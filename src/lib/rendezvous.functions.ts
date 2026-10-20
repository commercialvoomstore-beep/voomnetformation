import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

export const createRendezVous = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    // Abidjan = UTC+0
    const start = new Date(`${data.date}T${data.heure}:00Z`);
    if (isNaN(start.getTime()) || start.getTime() < Date.now()) {
      return { ok: false as const, error: "Date invalide ou passée." };
    }
    const end = new Date(start.getTime() + 30 * 60 * 1000);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("rendez_vous")
      .insert({
        nom: data.nom, email: data.email, telephone: data.telephone,
        formation: data.formation || null, date_souhaitee: start.toISOString(),
        message: data.message || null,
      })
      .select("id")
      .single();

    let bookingsOk = false;
    let bookingsId: string | null = null;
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
    } catch (e) {
      console.error("[rendez-vous] Bookings error:", e instanceof Error ? e.message : e);
    }

    if (row?.id) {
      await supabaseAdmin.from("rendez_vous")
        .update({ bookings_status: bookingsOk ? "booked" : "failed", bookings_id: bookingsId })
        .eq("id", row.id);
    }
    if (!row && !bookingsOk) return { ok: false as const, error: "Envoi impossible, réessayez." };
    return { ok: true as const, booked: bookingsOk };
  });
