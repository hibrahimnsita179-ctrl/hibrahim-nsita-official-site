import {Mail} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {useSiteData} from '../lib/siteData';
import {SocialIcon} from './SocialIcons';

export function SiteFooter() {
  const {locale, setLocale, t} = useLanguage();
  const {siteConfig, projects} = useSiteData();
  const currentYear = new Date().getFullYear();
  const activeSocialLinks = siteConfig.socialLinks.filter(
    (s) => s.url.trim().length > 0
  );

  return (
    <footer className="border-t border-[#E2E4E0] bg-[#FFFFFF] mt-20">
      <div className="max-w-[1200px] mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E2E4E0]">
          {/* Identity & Official Signature */}
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="inline-block font-display text-lg font-bold tracking-tight text-[#111315]"
            >
              {siteConfig.brandWordmark}
            </Link>
            <p className="text-sm text-[#4B525C] max-w-md leading-relaxed">
              {t.home.heroRole}. {t.footer.locationNote}
            </p>
            {siteConfig.contactEmail && (
              <p className="pt-0.5">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-medium text-[#111315] hover:text-[#1D4ED8] hover:underline break-all min-h-[36px]"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>{siteConfig.contactEmail}</span>
                </a>
              </p>
            )}
            {activeSocialLinks.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-2.5 pt-1"
                aria-label={t.social.heading}
              >
                {activeSocialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.platform} — ${siteConfig.fullName}`}
                    title={`${social.platform} (${social.handle})`}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] text-xs font-medium text-[#111315] transition-colors min-h-[40px]"
                  >
                    <SocialIcon id={social.id} className="w-4 h-4 shrink-0" />
                    <span>{social.platform}</span>
                  </a>
                ))}
              </div>
            )}
            <p className="text-xs font-mono tracking-tight text-[#6C737E] pt-1">
              {siteConfig.officialSignature}
            </p>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#6C737E] tracking-wide">
              {t.footer.navigationTitle}
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/biographie" className="text-[#4B525C] hover:text-[#111315] transition-colors">
                  {t.nav.biography}
                </Link>
              </li>
              <li>
                <Link to="/projets" className="text-[#4B525C] hover:text-[#111315] transition-colors">
                  {t.nav.projects}
                </Link>
              </li>
              <li>
                <Link to="/competences" className="text-[#4B525C] hover:text-[#111315] transition-colors">
                  {t.nav.skills}
                </Link>
              </li>
              <li>
                <Link to="/publications" className="text-[#4B525C] hover:text-[#111315] transition-colors">
                  {t.nav.publications}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#4B525C] hover:text-[#111315] transition-colors">
                  {t.nav.contactCta}
                </Link>
              </li>
            </ul>
          </div>

          {/* Projects */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#6C737E] tracking-wide">
              {t.footer.projectsTitle}
            </h2>
            <ul className="space-y-2 text-sm">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    to={`/projets/${project.slug}`}
                    className="text-[#4B525C] hover:text-[#111315] transition-colors"
                  >
                    {project.name}
                    <span className="text-[#6C737E] ml-2">· {project.platform}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom legal & i18n utility row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-[#6C737E]">
            © {currentYear} {siteConfig.fullName}. {t.footer.rights}
          </p>

          <div className="flex items-center gap-3" role="group" aria-label={t.footer.languageLabel}>
            <span className="text-xs text-[#6C737E]">{t.footer.languageLabel} :</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F1EE] border border-[#E2E4E0]">
              <button
                type="button"
                onClick={() => setLocale('fr')}
                aria-pressed={locale === 'fr'}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                  locale === 'fr'
                    ? 'bg-white text-[#111315] shadow-xs'
                    : 'text-[#4B525C] hover:text-[#111315]'
                }`}
              >
                Français
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                  locale === 'en'
                    ? 'bg-white text-[#111315] shadow-xs'
                    : 'text-[#4B525C] hover:text-[#111315]'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
