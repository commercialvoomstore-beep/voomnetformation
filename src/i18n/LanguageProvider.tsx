import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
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
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]!;

  return (
    <div className={`relative ${className}`} data-no-translate>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 min-[380px]:gap-1.5 xl:gap-2 px-1.5 min-[380px]:px-2 xl:px-3 py-1.5 min-[380px]:py-2 rounded-lg min-[380px]:rounded-xl border border-gray-200 bg-white text-[10px] min-[380px]:text-xs sm:text-sm font-bold text-[#032b5f] hover:border-[#7C3AED] transition-colors"
        aria-label={`Langue : ${current.code.toUpperCase()} ${current.label}`}
      >
        <img
          src={`https://flagcdn.com/w40/${current.cc}.png`}
          srcSet={`https://flagcdn.com/w80/${current.cc}.png 2x`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="h-3 w-4 min-[380px]:h-3.5 min-[380px]:w-5 shrink-0 rounded-[2px] object-cover shadow-sm"
        />
        <span className="hidden min-[380px]:inline lg:hidden xl:inline uppercase">{current.code}</span>
        <span className="hidden xl:inline">{current.label}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-slate-50 ${
                  l.code === lang ? "text-[#7C3AED] font-bold" : "text-gray-700"
                }`}
              >
                <img
                  src={`https://flagcdn.com/w40/${l.cc}.png`}
                  srcSet={`https://flagcdn.com/w80/${l.cc}.png 2x`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover shadow-sm"
                />
                <span className="uppercase">{l.code}</span>
                <span>{l.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
