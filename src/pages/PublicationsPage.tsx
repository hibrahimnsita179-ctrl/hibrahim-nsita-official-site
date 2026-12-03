import {useState} from 'react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import type {PublicationCategory} from '../types/content';
import {MediaFrame} from '../components/MediaFrame';

interface PublicationsPageProps {
  slug?: string;
}

type CategoryFilter = 'all' | PublicationCategory;

export function PublicationsPage({slug}: PublicationsPageProps) {
  const {locale, t, pick, pickList} = useLanguage();
  const {publications, projects, siteConfig} = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');

  const publishedList = publications.filter((p) => p.status === 'published');
  const activeArticle = slug
    ? publishedList.find((p) => p.slug === slug)
    : undefined;

  usePageSeo(
    activeArticle
      ? {
          title: `${pick(activeArticle.title)} — Hibrahim Nsita`,
          description: pick(activeArticle.summary),
          path: `/publications/${activeArticle.slug}`,
          ogType: 'article',
          image: activeArticle.coverImage?.src,
          publication: activeArticle,
          config: siteConfig,
        }
      : {
          title:
            locale === 'fr'
              ? 'Publications — Hibrahim Nsita | Articles & Analyses'
              : 'Publications — Hibrahim Nsita | Articles & Insights',
          description:
            locale === 'fr'
              ? 'Articles, idées innovantes, projets de recherche, analyses technologiques et actualités officielles publiés par Hibrahim Nsita.'
              : 'Articles, innovative ideas, research notes, technology analyses, and official updates published by Hibrahim Nsita.',
          path: '/publications',
          ogType: 'website',
          noIndex: publishedList.length === 0,
          config: siteConfig,
        },
    locale
  );

  // Single publication page (/publications/:slug)
  if (slug && activeArticle) {
    const relatedProject = activeArticle.relatedProjectSlug
      ? projects.find((pr) => pr.slug === activeArticle.relatedProjectSlug)
      : undefined;
    const otherArticles = publishedList
      .filter((p) => p.slug !== activeArticle.slug)
      .slice(0, 3);

    return (
      <div className="max-w-[920px] mx-auto px-6 pt-10 pb-20">
        <div className="mb-8">
          <Link
            to="/publications"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4B525C] hover:text-[#111315] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.publications.backToList}</span>
          </Link>
        </div>

        <article className="space-y-10">
          <header className="space-y-4 pb-8 border-b border-[#E2E4E0]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C737E]">
              <span className="font-medium text-[#1D4ED8]">
                {pick(activeArticle.categoryLabel)}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={activeArticle.publishedAt} className="font-mono tabular-nums">
                {activeArticle.publishedAt}
              </time>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {activeArticle.readingTimeMinutes} {t.publications.readTimeUnit}
              </span>
              <span aria-hidden="true">·</span>
              <span>Hibrahim Nsita</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight leading-tight text-[#111315]">
              {pick(activeArticle.title)}
            </h1>

            <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">
              {pick(activeArticle.summary)}
            </p>
          </header>

          {activeArticle.coverImage && (
            <figure>
              <MediaFrame
                src={activeArticle.coverImage.src}
                alt={pick(activeArticle.coverImage.alt)}
                aspectClass="aspect-[16/9]"
                priority
                fallbackTitle={pick(activeArticle.title)}
              />
            </figure>
          )}

          <div className="space-y-10">
            {activeArticle.sections.map((section) => (
              <section key={section.heading.fr} className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#111315]">
                  {pick(section.heading)}
                </h2>
                <div className="space-y-4">
                  {pickList(section.paragraphs).map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-base sm:text-[17px] text-[#2C3138] leading-[1.75]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {relatedProject && (
            <aside className="bg-white border border-[#E2E4E0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6C737E]">
                  {t.publications.relatedProject}
                </p>
                <p className="font-display text-lg font-semibold text-[#111315]">
                  {relatedProject.name}
                </p>
                <p className="text-sm text-[#4B525C]">{pick(relatedProject.shortSummary)}</p>
              </div>
              <Link
                to={`/projets/${relatedProject.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.projects.viewProject}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </aside>
          )}

          {/* Other publications for internal SEO linking */}
          <nav
            aria-label={t.publications.title}
            className="pt-10 border-t border-[#E2E4E0] space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#111315]">
              {t.home.publicationsHeading}
            </h2>
            <div className="divide-y divide-[#E2E4E0]">
              {otherArticles.map((item) => (
                <div key={item.slug} className="py-3.5 flex items-center justify-between gap-4">
                  <Link
                    to={`/publications/${item.slug}`}
                    className="text-sm sm:text-base font-medium text-[#111315] hover:text-[#1D4ED8] transition-colors"
                  >
                    {pick(item.title)}
                  </Link>
                  <time
                    dateTime={item.publishedAt}
                    className="text-xs font-mono text-[#6C737E] whitespace-nowrap shrink-0 tabular-nums"
                  >
                    {item.publishedAt}
                  </time>
                </div>
              ))}
            </div>
          </nav>
        </article>
      </div>
    );
  }

  // Publications Index (/publications)
  const categories: CategoryFilter[] = [
    'all',
    'article',
    'idee-innovante',
    'recherche',
    'analyse-tech',
    'actualite',
  ];

  const filteredPublications =
    selectedCategory === 'all'
      ? publishedList
      : publishedList.filter((p) => p.category === selectedCategory);

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-20 lg:pt-16">
      <header className="max-w-3xl space-y-4 pb-10 border-b border-[#E2E4E0]">
        <p className="text-sm font-medium text-[#4B525C]">{t.publications.kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111315]">
          {t.publications.title}
        </h1>
        <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">{t.publications.lead}</p>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label={t.publications.title}
          className="pt-4 flex flex-wrap items-center gap-1.5"
        >
          {categories.map((cat) => {
            const label =
              cat === 'all' ? t.publications.allCategories : t.publications.categories[cat];
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                  active
                    ? 'bg-[#111315] text-white border-[#111315]'
                    : 'bg-white text-[#4B525C] border-[#E2E4E0] hover:border-[#111315] hover:text-[#111315]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <section className="divide-y divide-[#E2E4E0]">
        {publishedList.length === 0 ? (
          <p className="py-12 text-base text-[#4B525C]">{t.publications.noPublished}</p>
        ) : filteredPublications.length === 0 ? (
          <p className="py-12 text-base text-[#4B525C]">{t.publications.emptyFilter}</p>
        ) : (
          filteredPublications.map((pub) => (
            <article
              key={pub.slug}
              className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-3 space-y-1 text-xs text-[#6C737E]">
                <p className="font-medium text-[#1D4ED8]">{pick(pub.categoryLabel)}</p>
                <p>
                  <time dateTime={pub.publishedAt} className="font-mono tabular-nums">
                    {pub.publishedAt}
                  </time>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">
                    {pub.readingTimeMinutes} {t.publications.readTimeUnit}
                  </span>
                </p>
              </div>

              <div className="lg:col-span-7 space-y-2.5">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#111315]">
                  <Link
                    to={`/publications/${pub.slug}`}
                    className="hover:text-[#1D4ED8] transition-colors"
                  >
                    {pick(pub.title)}
                  </Link>
                </h2>
                <p className="text-sm sm:text-base text-[#4B525C] leading-relaxed">
                  {pick(pub.summary)}
                </p>
              </div>

              <div className="lg:col-span-2 lg:text-right">
                <Link
                  to={`/publications/${pub.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{t.publications.readArticle}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
