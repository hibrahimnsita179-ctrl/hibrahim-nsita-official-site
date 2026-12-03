import {ArrowLeft, ArrowRight, Film} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import type {Project} from '../types/content';
import {MediaFrame} from '../components/MediaFrame';
import {MotionReveal} from '../components/MotionReveal';

interface ProjectsPageProps {
  slug?: string;
}

function ProjectDetailSection({
  project,
  isStandalone,
}: {
  project: Project;
  isStandalone: boolean;
}) {
  const {t, pick, pickList} = useLanguage();

  return (
    <article
      id={project.slug}
      className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-10 space-y-10"
    >
      {/* Header row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-8 border-b border-[#E2E4E0]">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C737E]">
            <span>{project.ecosystem || 'HIBRA'}</span>
            <span aria-hidden="true">·</span>
            <span>{project.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{pick(project.category)}</span>
          </div>

          {isStandalone ? (
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111315]">
              {project.name}
            </h1>
          ) : (
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111315]">
              <Link
                to={`/projets/${project.slug}`}
                className="hover:text-[#1D4ED8] transition-colors"
              >
                {project.name}
              </Link>
            </h2>
          )}

          <p className="text-sm font-medium text-[#1D4ED8]">
            {pick(project.maturityLabel)}
          </p>
        </div>

        {!isStandalone && (
          <Link
            to={`/projets/${project.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>{t.projects.viewProject}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Presentation & Objective + Visual Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
              {t.projects.presentationLabel}
            </h3>
            <p className="text-base text-[#111315] leading-relaxed">
              {pick(project.presentation)}
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-[#E2E4E0]">
            <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
              {t.projects.objectiveLabel}
            </h3>
            <p className="text-base text-[#4B525C] leading-relaxed">
              {pick(project.objective)}
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-[#E2E4E0]">
            <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
              {t.projects.progressLabel}
            </h3>
            <p className="text-sm sm:text-base text-[#4B525C] leading-relaxed">
              {pick(project.realProgress)}
            </p>
          </div>
        </div>

        {/* Editable Screenshots */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
            {t.projects.screenshotsLabel}
          </h3>
          {project.screenshots.map((shot) => (
            <figure key={shot.src} className="space-y-2">
              <MediaFrame
                src={shot.src}
                alt={pick(shot.alt)}
                aspectClass="aspect-[4/3]"
                fallbackTitle={project.name}
              />
              {shot.caption && (
                <figcaption className="text-xs text-[#6C737E]">
                  {pick(shot.caption)}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>

      {/* Features & Future Evolutions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#E2E4E0]">
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
            {t.projects.featuresLabel}
          </h3>
          <ul className="divide-y divide-[#E2E4E0] border-t border-b border-[#E2E4E0]">
            {project.features.map((feat) => (
              <li
                key={feat.label.fr}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <span className="text-sm text-[#111315]">{pick(feat.label)}</span>
                <span className="text-xs font-medium text-[#4B525C] whitespace-nowrap shrink-0">
                  {pick(feat.statusLabel)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-sans text-xs font-semibold text-[#6C737E]">
            {t.projects.futureLabel}
          </h3>
          <ul className="space-y-2.5">
            {pickList(project.futureEvolutions).map((item) => (
              <li key={item} className="text-sm text-[#4B525C] flex items-start gap-2.5">
                <span aria-hidden="true" className="text-[#1D4ED8] font-mono">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Extensible Demo Video Slot */}
          <div className="pt-5 border-t border-[#E2E4E0] space-y-2">
            <h4 className="font-sans text-xs font-semibold text-[#6C737E] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>{t.projects.videosLabel}</span>
            </h4>
            {project.videos.length > 0 ? (
              <ul className="space-y-2">
                {project.videos.map((vid) => (
                  <li key={vid.id} className="text-sm">
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1D4ED8] hover:underline font-medium"
                    >
                      {pick(vid.title)}
                    </a>
                    <p className="text-xs text-[#6C737E]">{pick(vid.description)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#6C737E] leading-relaxed">{t.projects.videosEmpty}</p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsPage({slug}: ProjectsPageProps) {
  const {locale, t, pick} = useLanguage();
  const {projects, siteConfig} = useSiteData();
  const activeProject = slug ? projects.find((p) => p.slug === slug) : undefined;

  usePageSeo(
    activeProject
      ? {
          title: `${activeProject.name} — Hibrahim Nsita`,
          description: pick(activeProject.shortSummary),
          path: `/projets/${activeProject.slug}`,
          ogType: 'website',
          image: activeProject.screenshots[0]?.src,
          project: activeProject,
          config: siteConfig,
        }
      : {
          title:
            locale === 'fr'
              ? 'Projets technologiques HIBRA — Hibrahim Nsita'
              : 'HIBRA Technology Projects — Hibrahim Nsita',
          description:
            locale === 'fr'
              ? 'Découvrez HIBRA VOICE STUDIO, NSITA AI et RDC CONNECT : objectifs, fonctionnalités et état réel d’avancement de Hibrahim Nsita.'
              : 'Explore HIBRA VOICE STUDIO, NSITA AI, and RDC CONNECT: objectives, features, and real development status by Hibrahim Nsita.',
          path: '/projets',
          ogType: 'website',
          config: siteConfig,
        },
    locale
  );

  if (slug && activeProject) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 pt-10 pb-20">
        <div className="mb-8">
          <Link
            to="/projets"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4B525C] hover:text-[#111315] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.projects.backToList}</span>
          </Link>
        </div>

        <ProjectDetailSection project={activeProject} isStandalone />
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-20 lg:pt-16">
      <header className="max-w-3xl space-y-4 pb-12">
        <p className="text-sm font-medium text-[#4B525C]">{t.projects.kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111315]">
          {t.projects.title}
        </h1>
        <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">{t.projects.lead}</p>

        {/* Quick jump anchors */}
        <nav aria-label="Accès rapide aux projets" className="pt-4 flex flex-wrap gap-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              to={`/projets/${p.slug}`}
              className="px-4 py-2 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {p.name}
            </Link>
          ))}
        </nav>
      </header>

      <div className="space-y-10">
        {projects.map((project, idx) => (
          <MotionReveal key={project.slug} delay={idx * 0.04}>
            <ProjectDetailSection project={project} isStandalone={false} />
          </MotionReveal>
        ))}
      </div>
    </div>
  );
}
