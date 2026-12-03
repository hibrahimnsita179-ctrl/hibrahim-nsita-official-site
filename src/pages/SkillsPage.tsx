import {useState} from 'react';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import {skillDomains} from '../data/skills';
import type {SkillDomain} from '../types/content';
import {MotionReveal} from '../components/MotionReveal';

type SkillFilter = 'all' | 'professional' | 'interest';

function SkillCard({domain}: {domain: SkillDomain}) {
  const {t, pick, pickList} = useLanguage();

  return (
    <article className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
      <div className="space-y-3">
        <p className="text-xs font-medium text-[#1D4ED8]">{pick(domain.subtitle)}</p>
        <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111315]">
          {pick(domain.title)}
        </h3>
        <p className="text-sm sm:text-base text-[#4B525C] leading-relaxed">
          {pick(domain.description)}
        </p>
      </div>

      <div className="pt-5 border-t border-[#E2E4E0] space-y-3">
        <p className="text-xs font-semibold text-[#6C737E]">{t.skills.pillarsLabel}</p>
        <ul className="space-y-2">
          {pickList(domain.focusAreas).map((area) => (
            <li key={area} className="text-sm text-[#111315] flex items-start gap-2.5">
              <span aria-hidden="true" className="text-[#1D4ED8] font-mono">
                —
              </span>
              <span>{area}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function SkillsPage() {
  const {locale, t} = useLanguage();
  const {siteConfig} = useSiteData();
  const [filter, setFilter] = useState<SkillFilter>('all');

  usePageSeo(
    {
      title:
        locale === 'fr'
          ? 'Compétences & Intérêts — Hibrahim Nsita'
          : 'Skills & Interests — Hibrahim Nsita',
      description:
        locale === 'fr'
          ? 'Compétences de Hibrahim Nsita : biologie médicale, enseignement des sciences, Android, audio, intelligence artificielle et innovation.'
          : 'Skills and interests of Hibrahim Nsita: medical biology, science teaching, Android development, audio, AI, and technology innovation.',
      path: '/competences',
      ogType: 'website',
      config: siteConfig,
    },
    locale
  );

  const professionalSkills = skillDomains.filter((d) => d.group === 'professional');
  const interestDomains = skillDomains.filter((d) => d.group === 'interest');

  const showProfessional = filter === 'all' || filter === 'professional';
  const showInterest = filter === 'all' || filter === 'interest';

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-20 lg:pt-16">
      <header className="max-w-3xl space-y-4 pb-10 border-b border-[#E2E4E0]">
        <p className="text-sm font-medium text-[#4B525C]">{t.skills.kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111315]">
          {t.skills.title}
        </h1>
        <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">{t.skills.lead}</p>

        {/* Interactive Filter Segmented Control */}
        <div
          role="group"
          aria-label={t.skills.title}
          className="pt-4 inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F1EE] border border-[#E2E4E0]"
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
              filter === 'all'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#4B525C] hover:text-[#111315]'
            }`}
          >
            {t.skills.filterAll}
          </button>
          <button
            type="button"
            onClick={() => setFilter('professional')}
            aria-pressed={filter === 'professional'}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
              filter === 'professional'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#4B525C] hover:text-[#111315]'
            }`}
          >
            {t.skills.filterPro}
          </button>
          <button
            type="button"
            onClick={() => setFilter('interest')}
            aria-pressed={filter === 'interest'}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
              filter === 'interest'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#4B525C] hover:text-[#111315]'
            }`}
          >
            {t.skills.filterInterest}
          </button>
        </div>
      </header>

      <div className="space-y-16 pt-12">
        {showProfessional && (
          <section aria-labelledby="pro-skills-heading" className="space-y-8">
            <div className="space-y-2">
              <h2
                id="pro-skills-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]"
              >
                {t.skills.proSectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#4B525C] max-w-2xl">
                {t.skills.proSectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {professionalSkills.map((domain, idx) => (
                <MotionReveal key={domain.id} delay={idx * 0.04}>
                  <SkillCard domain={domain} />
                </MotionReveal>
              ))}
            </div>
          </section>
        )}

        {showInterest && (
          <section
            aria-labelledby="interest-skills-heading"
            className={`space-y-8 ${showProfessional ? 'pt-12 border-t border-[#E2E4E0]' : ''}`}
          >
            <div className="space-y-2">
              <h2
                id="interest-skills-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#111315]"
              >
                {t.skills.interestSectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#4B525C] max-w-2xl">
                {t.skills.interestSectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {interestDomains.map((domain, idx) => (
                <MotionReveal key={domain.id} delay={idx * 0.04}>
                  <SkillCard domain={domain} />
                </MotionReveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
