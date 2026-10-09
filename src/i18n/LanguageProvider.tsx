import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import {
  DICTIONARIES,
  LANGUAGES,
  STORAGE_KEY,
  langFromBrowser,
  langFromCountry,
  type LangCode,
} from "./index";
import { detectCountry } from "./geo.functions";

type Ctx = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (s: string) => string;
  dir: "ltr" | "rtl";
};

const LanguageContext = createContext<Ctx>({
  lang: "fr",
  setLang: () => {},
  t: (s) => s,
  dir: "ltr",
});

export const useLanguage = () => useContext(LanguageContext);

function readStoredLang(): LangCode | null {
  try {
    const stored = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (stored && LANGUAGES.some((l) => l.code === stored)) return stored as LangCode;
  } catch {
    /* ignore */
  }
  return null;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Initialise synchronously from the saved choice to avoid a flash of French.
  const [lang, setLangState] = useState<LangCode>(() => readStoredLang() ?? "fr");

  useEffect(() => {
    let cancelled = false;
    const stored = readStoredLang();
    if (stored) {
      setLangState(stored);
      return;
    }
    (async () => {
      let next: LangCode | null = null;
      try {
        const res = await detectCountry();
        if (res?.country) next = langFromCountry(res.country);
      } catch {
        /* ignore */
      }
      if (!next) next = langFromBrowser();
      if (!cancelled && next) setLangState(next);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setLang = (l: LangCode) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  };

  const dir = LANGUAGES.find((l) => l.code === lang)?.dir ?? "ltr";

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useMemo(() => {
    if (lang === "fr") return (s: string) => s;
    const dict = DICTIONARIES[lang as Exclude<LangCode, "fr">] ?? {};
    return (s: string) => {
      const key = s.trim();
      if (!key) return s;
      const hit = dict[key];
      if (!hit) return s;
      // preserve surrounding whitespace
      const [, pre = "", , post = ""] = s.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? [];
      return pre + hit + post;
    };
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>{children}</LanguageContext.Provider>
  );
}

const ATTRS = ["placeholder", "title", "alt", "aria-label"];

/**
 * Translates the rendered DOM inside its wrapper, including text produced by
 * deeply nested components. Originals are memorised so switching back works.
 */
export function Translated({ children }: { children: ReactNode }) {
  const { t, lang } = useLanguage();
  const ref = React.useRef<HTMLDivElement | null>(null);
  const textStore = React.useRef(new WeakMap<Text, string>());
  const writtenText = React.useRef(new WeakMap<Text, string>());
  const attrStore = React.useRef(new WeakMap<Element, Record<string, string>>());
  const writtenAttr = React.useRef(new WeakMap<Element, Record<string, string>>());

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const originalText = textStore.current;
    const originalAttr = attrStore.current;
    const ourText = writtenText.current;
    const ourAttr = writtenAttr.current;

    const applyText = (node: Text) => {
      const original = originalText.get(node) ?? node.nodeValue ?? "";
      if (!originalText.has(node)) originalText.set(node, original);
      const next = lang === "fr" ? original : t(original);
      if (node.nodeValue !== next) node.nodeValue = next;
      ourText.set(node, next);
    };

    const applyAttrs = (el: Element) => {
      let store = originalAttr.get(el);
      if (!store) {
        store = {};
        for (const a of ATTRS) {
          const v = el.getAttribute(a);
          if (v) store[a] = v;
        }
        originalAttr.set(el, store);
      }
      const written = ourAttr.get(el) ?? {};
      for (const [a, original] of Object.entries(store)) {
        const next = lang === "fr" ? original : t(original);
        if (el.getAttribute(a) !== next) el.setAttribute(a, next);
        written[a] = next;
      }
      ourAttr.set(el, written);
    };

    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        applyText(node as Text);
        return;
      }
       if (node.nodeType !== Node.ELEMENT_NODE) return;
       const el = node as Element;
       if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.hasAttribute("data-no-translate")) return;
       applyAttrs(el);
      el.childNodes.forEach(walk);
    };

    walk(root);

    const observer = new MutationObserver((records) => {
      observer.disconnect();
      for (const r of records) {
        if (r.type === "characterData" && r.target.nodeType === Node.TEXT_NODE) {
          const node = r.target as Text;
          // Ignore the mutations we caused ourselves, otherwise the source text
          // would be lost and later language switches would do nothing.
          if (ourText.get(node) !== node.nodeValue) originalText.delete(node);
          applyText(node);
        } else if (r.type === "attributes" && r.attributeName) {
          const el = r.target as Element;
          const attr = r.attributeName;
          const value = el.getAttribute(attr);
          if ((ourAttr.get(el) ?? {})[attr] !== value) {
            const store = originalAttr.get(el) ?? {};
            if (value) store[attr] = value;
            else delete store[attr];
            originalAttr.set(el, store);
          }
          applyAttrs(el);
        }
        r.addedNodes.forEach(walk);
      }
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      });
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });

    return () => observer.disconnect();
  }, [lang, t]);

  return <div ref={ref}>{children}</div>;
}

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]!;

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const width = Math.min(260, window.innerWidth - 24);
      const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
      setPos({ top: rect.bottom + 8, left, width });
    }
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`relative ${className}`} data-no-translate>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-10 items-center gap-1.5 px-2 sm:px-3 rounded-lg border-2 bg-white text-xs sm:text-sm font-bold text-[#032b5f] shadow-sm hover:border-[#C9A44C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] transition-colors ${open ? "border-[#C9A44C]" : "border-[#032b5f]/25"}`}
        aria-label={`Langue : ${current.code.toUpperCase()} ${current.label}`}
        title="Choisir la langue"
      >
        <img
          src={`https://flagcdn.com/w40/${current.cc}.png`}
          srcSet={`https://flagcdn.com/w80/${current.cc}.png 2x`}
          alt=""
          aria-hidden="true"
          className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10"
        />
        <span className="uppercase">{current.code}</span>
        <span className="hidden sm:inline font-medium text-[#032b5f]/80">{current.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#032b5f] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && pos && typeof document !== "undefined" &&
        createPortal(
          <div data-no-translate>
            <div className="fixed inset-0 z-[90] bg-black/20" onClick={() => setOpen(false)} />
            <div
              role="listbox"
              aria-label="Langue"
              style={{ top: pos.top, left: pos.left, width: pos.width }}
              className="fixed z-[100] max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#032b5f]/10 bg-white py-2 shadow-2xl"
            >
              {LANGUAGES.map((l) => {
                const active = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(l.code);
                      setOpen(false);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-sm sm:text-base hover:bg-slate-50 ${
                      active ? "bg-[#C9A44C]/10 font-bold text-[#032b5f]" : "text-gray-700"
                    }`}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${l.cc}.png`}
                      srcSet={`https://flagcdn.com/w80/${l.cc}.png 2x`}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-6 shrink-0 rounded-[2px] object-cover shadow-sm"
                    />
                    <span className="flex-1">{l.label}</span>
                    <span className="text-xs uppercase text-gray-400">{l.code}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#C9A44C]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
