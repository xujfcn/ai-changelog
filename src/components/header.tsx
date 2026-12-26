"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { getAllProviders } from "@/lib/data";
import { ProviderLogo } from "@/components/provider-logo";
import { SiteLogo } from "@/components/site-logo";
import { COMPARE_NAV_LABEL } from "@/lib/compare-pages";
import {
  defaultLocale,
  getDictionary,
  getLocalizedPath,
  localeLabels,
  locales,
  Locale,
  stripLocale,
} from "@/lib/i18n";

const LOCALE_FLAGS: Record<Locale, string> = {
  en: "us",
  zh: "cn",
  ru: "ru",
  ja: "jp",
  ko: "kr",
  pt: "pt",
};

function LocaleFlag({ locale, className = "" }: { locale: Locale; className?: string }) {
  return (
    <img
      src={`/flags/${LOCALE_FLAGS[locale]}.svg`}
      alt=""
      aria-hidden="true"
      width={18}
      height={13}
      className={`inline-block h-[13px] w-[18px] shrink-0 rounded-[2px] border border-black/10 object-cover ${className}`}
    />
  );
}

export function Header({ locale = defaultLocale }: { locale?: Locale }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const providers = getAllProviders();
  const pathname = usePathname();
  const t = getDictionary(locale).common;
  const pathWithoutLocale = stripLocale(pathname || "/");

  useEffect(() => {
    if (!langOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLangOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-14 max-w-6xl items-center px-4">
        <Link href={getLocalizedPath(locale)} className="mr-4 shrink-0 flex items-center gap-2.5">
          <SiteLogo size={26} />
          <span className="text-base sm:text-lg font-bold tracking-tight text-foreground">
            {t.siteShortName}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center space-x-3.5 text-sm font-medium whitespace-nowrap">
          {providers.map((p) => (
            <Link
              key={p.provider}
              href={getLocalizedPath(locale, `/${p.provider}`)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground text-foreground/70"
            >
              <ProviderLogo provider={p.provider} size={14} /> {p.displayName}
            </Link>
          ))}
          <Link
            href={getLocalizedPath(locale, "/compare")}
            className="whitespace-nowrap transition-colors hover:text-foreground text-foreground/70"
          >
            {COMPARE_NAV_LABEL[locale]}
          </Link>
          <Link
            href={getLocalizedPath(locale, "/changelog")}
            className="whitespace-nowrap transition-colors hover:text-foreground text-foreground/70"
          >
            {t.changelog}
          </Link>
        </nav>

        <div className="flex-1" />

        <div className="relative" ref={langMenuRef}>
          <button
            type="button"
            id="language-switcher"
            aria-label={t.language}
            aria-haspopup="menu"
            aria-expanded={langOpen}
            onClick={() => setLangOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent"
          >
            <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <LocaleFlag locale={locale} />
            <span className="whitespace-nowrap">{localeLabels[locale]}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${langOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          {langOpen && (
            <div
              role="menu"
              aria-labelledby="language-switcher"
              className="absolute right-0 mt-1.5 w-44 rounded-xl border border-border bg-card p-1 shadow-lg z-50"
            >
              {locales.map((item) => {
                const isActive = item === locale;
                return (
                  <Link
                    key={item}
                    role="menuitem"
                    href={getLocalizedPath(item, pathWithoutLocale)}
                    onClick={() => setLangOpen(false)}
                    className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                      isActive
                        ? "bg-accent font-semibold text-foreground"
                        : "text-foreground/80 hover:bg-accent/70 hover:text-foreground"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <LocaleFlag locale={item} />
                      <span className="truncate">{localeLabels[item]}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <span className="font-mono text-[10px] uppercase text-muted-foreground">
                        {item}
                      </span>
                      {isActive && <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <button
          className="ml-2 lg:hidden p-2 rounded-md text-foreground/80 hover:bg-accent hover:text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-border/60 bg-background">
          <nav className="container mx-auto max-w-6xl px-4 py-4 flex flex-col space-y-3">
            {providers.map((p) => (
              <Link
                key={p.provider}
                href={getLocalizedPath(locale, `/${p.provider}`)}
                className="inline-flex items-center gap-2 text-sm text-foreground/75 hover:text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                <ProviderLogo provider={p.provider} size={15} /> {p.displayName}
              </Link>
            ))}
            <Link
              href={getLocalizedPath(locale, "/compare")}
              className="text-sm text-foreground/75 hover:text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              {COMPARE_NAV_LABEL[locale]}
            </Link>
            <Link
              href={getLocalizedPath(locale, "/changelog")}
              className="text-sm text-foreground/75 hover:text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              {t.changelog}
            </Link>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 sm:hidden">
              {locales.map((item) => (
                <Link
                  key={item}
                  href={getLocalizedPath(item, pathWithoutLocale)}
                  className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm ${
                    item === locale ? "bg-accent font-medium text-foreground" : "text-muted-foreground"
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  <LocaleFlag locale={item} />
                  <span>{localeLabels[item]}</span>
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
