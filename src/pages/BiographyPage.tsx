import {ArrowRight} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import {MediaFrame} from '../components/MediaFrame';
import {MotionReveal} from '../components/MotionReveal';

export function BiographyPage() {
  const {locale, t, pick, pickList} = useLanguage();
  const {siteConfig, biographyLead, biographyChapters} = useSiteData();

  usePageSeo(
    {
      title:
        locale === 'fr'
          ? 'Biographie — Hibrahim Nsita | Parcours & Vision'
          : 'Biography — Hibrahim Nsita | Background & Vision',
      description:
        locale === 'fr'
          ? 'Parcours de Hibrahim Nsita à Kinshasa : biologie médicale, enseignement des sciences de la vie et de la Terre, Android, IA et innovation.'
          : 'Background of Hibrahim Nsita in Kinshasa: medical biology training, science teaching, Android development, AI exploration, and innovation.',
      path: '/biographie',
      ogType: 'profile',
      config: siteConfig,
    },
    locale
  );

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-20 lg:pt-16">
      {/* Page Header & Official Portrait */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 border-b border-[#E2E4E0]">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-sm font-medium text-[#4B525C]">{t.biography.kicker}</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111315]">
            {t.biography.title}
          </h1>
          <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">
            {pick(biographyLead) || t.biography.lead}
          </p>
          <p className="text-xs text-[#6C737E] pt-2 flex flex-wrap items-center gap-2">
            <span>{pick(siteConfig.location)}</span>
            <span aria-hidden="true">·</span>
            <span>{t.biography.workspaceCaption}</span>
          </p>
        </div>

        <figure className="lg:col-span-5 max-w-sm lg:max-w-none w-full mx-auto">
          <MediaFrame
            src={siteConfig.portrait.src}
            alt={pick(siteConfig.portrait.alt)}
            aspectClass="aspect-[4/5]"
            objectPositionClass="object-top"
            priority
            fallbackTitle={siteConfig.fullName}
          />
          {siteConfig.portrait.caption && (
            <figcaption className="mt-2.5 text-xs text-[#6C737E]">
              {pick(siteConfig.portrait.caption)}
            </figcaption>
          )}
        </figure>
      </header>

      {/* Authentic Chapters */}
      <section aria-label={t.biography.title} className="divide-y divide-[#E2E4E0]">
        {biographyChapters.map((chapter, idx) => (
          <MotionReveal key={chapter.id} delay={idx * 0.04}>
            <article className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-4 space-y-2">
                <p className="font-mono text-xs text-[#6C737E] tabular-nums">
                  {chapter.index}.
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#111315]">
                  {pick(chapter.title)}
                </h2>
                <p className="text-sm text-[#1D4ED8] font-medium">{pick(chapter.context)}</p>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <p className="text-base text-[#4B525C] leading-relaxed">
                  {pick(chapter.narrative)}
                </p>

                <div className="pt-4 border-t border-[#E2E4E0]">
                  <h3 className="font-sans text-xs font-semibold text-[#6C737E] mb-3">
                    {t.biography.focusHeading}
                  </h3>
                  <ul className="space-y-2">
                    {pickList(chapter.keyFocus).map((point) => (
                      <li
                        key={point}
                        className="text-sm text-[#111315] flex items-start gap-2.5"
                      >
                        <span aria-hidden="true" className="text-[#1D4ED8] font-mono">
                          —
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </MotionReveal>
        ))}
      </section>

      {/* Bottom Navigation Actions */}
      <section className="pt-8 border-t border-[#E2E4E0] flex flex-wrap items-center gap-4">
        <Link
          to="/projets"
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <span>{t.biography.ctaProjects}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/competences"
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <span>{t.biography.ctaSkills}</span>
        </Link>
      </section>
    </div>
  );
}
