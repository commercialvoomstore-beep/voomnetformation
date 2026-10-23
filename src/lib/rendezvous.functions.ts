import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { neonSql } from "./neon.server";
import { notifyBookingMembers } from "./booking-notifications.server";
import { rendezVousEnd, isWeekend, isValidSlot } from "./rendezvous-time";
import { inPersonBooking } from "./booking-meeting";

const BUSINESS_ID = "VOOMNETFORMATION@voomnettechnology.ci";

const schema = z.object({
  nom: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  telephone: z.string().trim().min(6).max(30),
  formation: z.string().trim().max(200).optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  heure: z.string().regex(/^\d{2}:\d{2}$/),
  message: z.string().trim().max(1000).optional().default(""),
});

async function takenSlots(date: string): Promise<string[]> {
  const rows = await neonSql(
    `SELECT to_char(date_souhaitee AT TIME ZONE 'UTC', 'HH24:MI') AS h FROM rendez_vous
     WHERE date_souhaitee >= $1::timestamptz AND date_souhaitee < ($1::timestamptz + interval '1 day')
       AND coalesce(bookings_status, '') <> 'failed'`,
    [`${date}T00:00:00Z`],
  );
  return rows.map((r) => String(r["h"]));
}

export const getTakenSlots = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data }) => {
    try { return { taken: await takenSlots(data.date) }; }
    catch (e) { console.error("[rendez-vous] taken slots error:", e instanceof Error ? e.message : e); return { taken: [] as string[] }; }
  });

export const createRendezVous = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    // Abidjan = UTC+0
    const start = new Date(`${data.date}T${data.heure}:00Z`);
    if (isNaN(start.getTime()) || start.getTime() < Date.now()) {
      return { ok: false as const, error: "Date invalide ou passée." };
    }
    if (isWeekend(data.date)) return { ok: false as const, error: "Aucun rendez-vous le samedi ni le dimanche." };
    if (!isValidSlot(data.heure)) return { ok: false as const, error: "Les rendez-vous sont possibles de 9 h à 16 h." };
    try {
      if ((await takenSlots(data.date)).includes(data.heure)) {
        return { ok: false as const, error: "Ce créneau est déjà pris, choisissez une autre heure." };
      }
    } catch (e) {
      console.error("[rendez-vous] slot check error:", e instanceof Error ? e.message : e);
    }
    const end = rendezVousEnd(start);

    let row: { id: string } | null = null;
    try {
      const rows = await neonSql(
        `INSERT INTO rendez_vous (nom, email, telephone, formation, date_souhaitee, message)
         VALUES ($1,$2,$3,$4,$5::timestamptz,$6) RETURNING id`,
        [data.nom, data.email, data.telephone, data.formation || null, start.toISOString(), data.message || null],
      );
      row = rows[0] ? { id: String(rows[0]["id"]) } : null;
    } catch (e) {
      console.error("[rendez-vous] Neon save error:", e instanceof Error ? e.message : e);
    }

    let bookingsOk = false;
    let bookingsId: string | null = null;
    let membersNotified = false;
    try {
      const tenant = process.env["M365_TENANT_ID"];
      const clientId = process.env["M365_CLIENT_ID"];
      const secret = process.env["M365_CLIENT_SECRET"];
      if (!tenant || !clientId || !secret) throw new Error("M365 secrets missing");

      const tokRes = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId, client_secret: secret,
          scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials",
        }),
      });
      const tok = await tokRes.json();
      if (!tokRes.ok) throw new Error(`token ${tokRes.status} ${JSON.stringify(tok).slice(0, 300)}`);
      const auth = { Authorization: `Bearer ${tok.access_token}`, "Content-Type": "application/json" };
      const base = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/${encodeURIComponent(BUSINESS_ID)}`;

      const svcRes = await fetch(`${base}/services`, { headers: auth });
      const svc = await svcRes.json();
      if (!svcRes.ok) throw new Error(`services ${svcRes.status} ${JSON.stringify(svc).slice(0, 300)}`);
      const service = svc.value?.[0];
      if (!service) throw new Error("no bookings service");

      const notes = [data.formation && `Formation : ${data.formation}`, data.message].filter(Boolean).join("\n");
      const apptRes = await fetch(`${base}/appointments`, {
        method: "POST",
        headers: auth,
        body: JSON.stringify({
          ...inPersonBooking,
          serviceId: service.id,
          serviceName: service.displayName,
          customerTimeZone: "Africa/Abidjan",
          startDateTime: { dateTime: start.toISOString().slice(0, 19), timeZone: "UTC" },
          endDateTime: { dateTime: end.toISOString().slice(0, 19), timeZone: "UTC" },
          serviceNotes: notes,
          optOutOfCustomerEmail: false,
          customers: [{
            "@odata.type": "#microsoft.graph.bookingCustomerInformation",
            name: data.nom, emailAddress: data.email, phone: data.telephone, notes,
          }],
        }),
      });
      const appt = await apptRes.json();
      if (!apptRes.ok) throw new Error(`appointment ${apptRes.status} ${JSON.stringify(appt).slice(0, 300)}`);
      bookingsOk = true;
      bookingsId = appt.id ?? null;
      membersNotified = await notifyBookingMembers(tok.access_token, {
        ...data, bookingId: bookingsId, start, end,
      });
    } catch (e) {
      console.error("[rendez-vous] Bookings error:", e instanceof Error ? e.message : e);
    }

    if (row?.id) {
      await neonSql("UPDATE rendez_vous SET bookings_status = $1, bookings_id = $2 WHERE id = $3", [
        bookingsOk ? "booked" : "failed", bookingsId, row.id,
      ]).catch((e) => console.error("[rendez-vous] Neon update error:", e));
    }
    if (!row && !bookingsOk) return { ok: false as const, error: "Envoi impossible, réessayez." };
    return { ok: true as const, booked: bookingsOk, membersNotified };
  });
