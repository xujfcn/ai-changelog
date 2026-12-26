import Link from "next/link";
import { getAllProviders } from "@/lib/data";
import { ProviderLogo } from "@/components/provider-logo";
import { SiteLogo } from "@/components/site-logo";
import { defaultLocale, getDictionary, getLocalizedPath, Locale } from "@/lib/i18n";
import { apiText, crazyrouterLink } from "@/lib/crazyrouter";
import { COMPARE_NAV_LABEL } from "@/lib/compare-pages";

export function Footer({ locale = defaultLocale }: { locale?: Locale }) {
  const providers = getAllProviders();
  const t = getDictionary(locale);
  const toolsPath =
    locale === "zh"
      ? "/tools/zh/base-url-config-generator/"
      : locale === "ja"
        ? "/tools/ja/base-url-config-generator/"
        : locale === "ru"
          ? "/tools/ru/base-url-config-generator/"
          : "/tools/base-url-config-generator/";
  const ipcrazyToolsUrl =
    locale === "zh"
      ? "https://ipcrazy.com/zh/tools?utm_source=aichangelog&utm_medium=referral&utm_campaign=ecosystem_footer"
      : "https://ipcrazy.com/tools?utm_source=aichangelog&utm_medium=referral&utm_campaign=ecosystem_footer";

  return (
    <footer className="border-t border-border/40 bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href={getLocalizedPath(locale)} className="inline-flex items-center gap-2 text-lg font-bold">
              <SiteLogo size={24} /> {t.common.siteShortName}
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              {t.footer.tagline}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3">{t.common.providers}</h3>
            <ul className="space-y-2">
              {providers.map((p) => (
                <li key={p.provider}>
                  <Link
                    href={getLocalizedPath(locale, `/${p.provider}`)}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ProviderLogo provider={p.provider} size={14} /> {p.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3">{t.common.resources}</h3>
            <ul className="space-y-2">
              <li>
                <Link href={getLocalizedPath(locale, "/compare")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  {COMPARE_NAV_LABEL[locale]}
                </Link>
              </li>
              <li>
                <Link href={getLocalizedPath(locale, "/api-models")} className="text-sm text-muted-foreground hover:text-foreground">{apiText[locale].title}</Link>
              </li>
              <li>
                <Link
                  href={getLocalizedPath(locale, "/changelog")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t.changelog.heading}
                </Link>
              </li>
              <li>
                <Link
                  href="/feed.xml"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t.common.rssFeed}
                </Link>
              </li>
              <li>
                <Link
                  href="/sitemap.xml"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t.common.sitemap}
                </Link>
              </li>
              <li>
                <Link
                  href="/llms.txt"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  llms.txt
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-3">{t.common.apiAccess}</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={crazyrouterLink(locale, `/${locale}/pricing`, "seo", "footer_api")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t.common.crazyrouterApi} →
                </a>
              </li>
              <li>
                <a
                  href={crazyrouterLink(locale, toolsPath, "seo", "footer_tools")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {apiText[locale].quickstart} →
                </a>
              </li>
              <li>
                <a
                  href={ipcrazyToolsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  IPCrazy Proxy Tools →
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border/40 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} AI Model Changelog. {t.common.allRightsReserved}
          </p>
          <p className="text-sm text-muted-foreground">
            {t.common.poweredBy}{" "}
            <a
              href={crazyrouterLink(locale, `/${locale}/pricing`, "seo", "footer_powered_by")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:underline"
            >
              Crazyrouter
            </a>{" "}
            — {t.common.oneApiKey}
          </p>
        </div>
      </div>
    </footer>
  );
}
