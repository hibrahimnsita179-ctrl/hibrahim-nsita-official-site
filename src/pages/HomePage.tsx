import {ArrowRight, ExternalLink, Mail} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import {MediaFrame} from '../components/MediaFrame';
import {MotionReveal} from '../components/MotionReveal';
import {SocialIcon} from '../components/SocialIcons';

export function HomePage() {
  const {locale, t, pick} = useLanguage();
  const {siteConfig, projects, publications} = useSiteData();

  usePageSeo(
    {
      title:
        siteConfig.seoHome?.title?.[locale] ||
        (locale === 'fr'
          ? 'Hibrahim Nsita — Créateur, Développeur & Enseignant'
          : 'Hibrahim Nsita — Creator, Developer & Educator'),
      description:
        siteConfig.seoHome?.description?.[locale] ||
        (locale === 'fr'
          ? 'Site officiel de Hibrahim Nsita à Kinshasa, RDC : biologie médicale, enseignement des sciences, développement Android, IA et projets HIBRA.'
          : 'Official website of Hibrahim Nsita in Kinshasa, DRC: medical biology, science education, Android development, AI, and HIBRA projects.'),
      path: '/',
      ogType: 'profile',
      config: siteConfig,
    },
    locale
  );

  const featuredPublications = publications
    .filter((p) => p.status === 'published')
    .slice(0, 3);
  const activeSocialLinks = siteConfig.socialLinks.filter(
    (s) => s.url.trim().length > 0
  );

  return (
    <div>
      {/* Hero Split Section */}
      <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div className="space-y-6">
              <p className="text-sm font-medium text-[#4B525C]">{t.home.kicker}</p>

              <div className="space-y-4">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-[#111315]">
                  {siteConfig.fullName || t.home.heroHeadline}
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#1D4ED8] leading-snug max-w-xl">
                  {pick(siteConfig.tagline) || t.home.heroRole}
                </p>
              </div>

              <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed max-w-2xl pt-2">
                {pick(siteConfig.visionStatement)}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  to="/projets"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>{t.home.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/biographie"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>{t.home.secondaryCta}</span>
                </Link>
              </div>
            </div>

            <div className="pt-10 mt-10 border-t border-[#E2E4E0] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6C737E]">
              <span>{pick(siteConfig.location)}</span>
              <span aria-hidden="true">·</span>
              <span>Écosystème HIBRA</span>
              <span aria-hidden="true">·</span>
              <span>Biologie médicale · SVT · Android · IA</span>
            </div>
          </div>

          {/* Right Column: Official Real Portrait */}
          <div className="lg:col-span-5 flex flex-col">
            <figure className="flex-1 flex flex-col">
              <MediaFrame
                src={siteConfig.portrait.src}
                alt={pick(siteConfig.portrait.alt)}
                aspectClass="aspect-[4/5] lg:aspect-[3/4] lg:h-full lg:min-h-[460px]"
                objectPositionClass="object-top"
                priority
                fallbackTitle={siteConfig.fullName}
              />
              {siteConfig.portrait.caption && (
                <figcaption className="mt-3 text-xs text-[#6C737E]">
                  {pick(siteConfig.portrait.caption)}
                </figcaption>
              )}
            </figure>
          </div>
        </div>
      </section>

      {/* Core Activity Domains */}
      <section className="border-t border-[#E2E4E0] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#E2E4E0]">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]">
                {t.home.domainsHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#4B525C] max-w-2xl">
                {t.home.domainsLead}
              </p>
            </div>
            <Link
              to="/competences"
              className="text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              {t.nav.skills} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
            {t.home.domains.map((domain, idx) => (
              <MotionReveal key={domain.index} delay={idx * 0.05}>
                <article className="space-y-3">
                  <p className="font-mono text-xs text-[#6C737E] tabular-nums">{domain.index}.</p>
                  <h3 className="font-display text-xl font-semibold text-[#111315]">
                    {domain.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B525C] leading-relaxed">
                    {domain.description}
                  </p>
                </article>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Technological Projects */}
      <section className="border-t border-[#E2E4E0] bg-[#F8F8F6]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]">
                {t.home.projectsHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#4B525C] max-w-2xl">
                {t.home.projectsLead}
              </p>
            </div>
            <Link
              to="/projets"
              className="text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              {t.home.allProjectsLink} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map((project, idx) => (
              <MotionReveal key={project.slug} delay={idx * 0.05}>
                <article className="h-full flex flex-col bg-white border border-[#E2E4E0] rounded-2xl overflow-hidden hover:border-[#C6C9C2] transition-colors">
                  {project.screenshots[0] && (
                    <Link to={`/projets/${project.slug}`} className="block p-3 pb-0">
                      <MediaFrame
                        src={project.screenshots[0].src}
                        alt={pick(project.screenshots[0].alt)}
                        aspectClass="aspect-[4/3]"
                        fallbackTitle={project.name}
                      />
                      <p className="mt-2 px-1 text-[11px] text-[#6C737E]">
                        {locale === 'fr' ? 'Visuel conceptuel' : 'Concept visual'}
                      </p>
                    </Link>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs text-[#6C737E]">
                        {project.platform} · {pick(project.maturityLabel)}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#111315]">
                        <Link
                          to={`/projets/${project.slug}`}
                          className="hover:text-[#1D4ED8] transition-colors"
                        >
                          {project.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#4B525C] leading-relaxed">
                        {pick(project.shortSummary)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E2E4E0]">
                      <Link
                        to={`/projets/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline"
                      >
                        <span>{t.home.projectDetailLink}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Publications */}
      {(siteConfig.siteSettings?.showPublicationsOnHome ?? true) && (
      <section className="border-t border-[#E2E4E0] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2E4E0]">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]">
              {t.home.publicationsHeading}
            </h2>
            <Link
              to="/publications"
              className="text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              {t.home.allPublicationsLink} →
            </Link>
          </div>

          <div className="divide-y divide-[#E2E4E0]">
            {featuredPublications.length === 0 ? (
              <p className="py-8 text-sm sm:text-base text-[#4B525C]">
                {t.home.publicationsEmpty}
              </p>
            ) : (
              featuredPublications.map((pub) => (
                <article
                  key={pub.slug}
                  className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C737E]">
                      <span>{pick(pub.categoryLabel)}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={pub.publishedAt} className="font-mono tabular-nums">
                        {pub.publishedAt}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {pub.readingTimeMinutes} {t.publications.readTimeUnit}
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#111315]">
                      <Link
                        to={`/publications/${pub.slug}`}
                        className="hover:text-[#1D4ED8] transition-colors"
                      >
                        {pick(pub.title)}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#4B525C]">{pick(pub.summary)}</p>
                  </div>

                  <Link
                    to={`/publications/${pub.slug}`}
                    className="text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.publications.readArticle} →
                  </Link>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
      )}

      {/* Section Retrouvez-moi sur les réseaux sociaux */}
      {activeSocialLinks.length > 0 && (
        <section
          aria-labelledby="home-social-heading"
          className="border-t border-[#E2E4E0] bg-[#F8F8F6]"
        >
          <div className="max-w-[1200px] mx-auto px-6 py-16">
            <div className="space-y-2 pb-8">
              <h2
                id="home-social-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]"
              >
                {t.social.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#4B525C] max-w-2xl">
                {t.social.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeSocialLinks.map((social, idx) => {
                const desc =
                  social.id === 'youtube'
                    ? t.social.descriptions.youtube
                    : social.id === 'facebook'
                      ? t.social.descriptions.facebook
                      : '';
                return (
                  <MotionReveal key={social.id} delay={idx * 0.05}>
                    <article className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:border-[#C6C9C2] transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] flex items-center justify-center shrink-0">
                          <SocialIcon id={social.id} className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-display text-xl font-semibold text-[#111315]">
                            {social.platform}
                          </h3>
                          <p className="text-xs font-mono text-[#6C737E]">
                            {social.handle}
                          </p>
                          {desc && (
                            <p className="text-sm text-[#4B525C] pt-1">{desc}</p>
                          )}
                        </div>
                      </div>

                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                      >
                        <span>{t.social.visitProfile}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </article>
                  </MotionReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section Contact professionnel */}
      <section aria-labelledby="professional-contact-heading" className="border-t border-[#E2E4E0] bg-[#F8F8F6]">
        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="bg-white border border-[#E2E4E0] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                {t.home.professionalContactKicker}
              </p>
              <h2
                id="professional-contact-heading"
                className="font-display text-2xl font-semibold text-[#111315]"
              >
                {t.home.closingTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#4B525C]">{t.home.closingBody}</p>
              {siteConfig.contactEmail && (
                <p className="pt-1">
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="font-mono text-sm font-medium text-[#111315] hover:text-[#1D4ED8] hover:underline break-all"
                  >
                    {siteConfig.contactEmail}
                  </a>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {siteConfig.contactEmail && (
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t.home.emailCta}</span>
                </a>
              )}
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>{t.home.closingCta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
