import {useState} from 'react';
import {Eye, Plus, Save, Trash2, X} from 'lucide-react';
import {
  deleteAdminProject,
  deleteAdminPublication,
  sanitizeSlug,
  saveAdminProject,
  saveAdminPublication,
} from '../../lib/adminService';
import type {
  AdminProject,
  AdminPublication,
  ManagedMediaAsset,
  ProjectMaturity,
  PublicationCategory,
  PublishStatus,
} from '../../types/content';

const MATURITY_LABELS: Record<ProjectMaturity, {fr: string; en: string}> = {
  concept: {fr: 'Concept initial · Phase d’étude', en: 'Initial Concept · Study Phase'},
  prototype: {fr: 'Architecture & prototype exploratoire', en: 'Architecture & Exploratory Prototype'},
  active_development: {fr: 'Développement actif · Prototype itératif', en: 'Active Development · Iterative Prototype'},
  experimental: {fr: 'Prototype expérimental · Recherche', en: 'Experimental Prototype · Research'},
};

const PUB_CATEGORY_LABELS: Record<PublicationCategory, {fr: string; en: string}> = {
  article: {fr: 'Article', en: 'Article'},
  'idee-innovante': {fr: 'Idée innovante', en: 'Innovative Idea'},
  recherche: {fr: 'Projet de recherche', en: 'Research Note'},
  'analyse-tech': {fr: 'Analyse technologique', en: 'Technology Analysis'},
  actualite: {fr: 'Actualité officielle', en: 'Official Update'},
};

// ---------------------------------------------------------------------------
// Module 5: Gestion de mes réalisations et projets
// ---------------------------------------------------------------------------
export function ProjectsModule({
  ownerUid,
  projects,
  mediaAssets,
  onRefresh,
  notify,
}: {
  ownerUid: string;
  projects: AdminProject[];
  mediaAssets: ManagedMediaAsset[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [saving, setSaving] = useState(false);

  const createBlankProject = (): AdminProject => ({
    id: '',
    slug: '',
    name: '',
    ecosystem: 'HIBRA',
    platform: 'Android',
    publishStatus: 'draft',
    category: {fr: 'Application technologique', en: 'Technology Application'},
    maturity: 'prototype',
    maturityLabel: MATURITY_LABELS.prototype,
    shortSummary: {fr: '', en: ''},
    presentation: {fr: '', en: ''},
    objective: {fr: '', en: ''},
    features: [
      {
        label: {fr: 'Première fonctionnalité en test', en: 'Initial feature under testing'},
        status: 'in_progress',
        statusLabel: {fr: 'En développement', en: 'In development'},
      },
    ],
    realProgress: {fr: '', en: ''},
    futureEvolutions: {fr: [''], en: ['']},
    screenshots: [],
    videos: [],
    schemaCategory: 'SoftwareApplication',
    operatingSystem: 'Android',
    orderIndex: projects.length + 1,
    ownerUid,
  });

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.name.trim() || !editing.shortSummary.fr.trim() || !editing.presentation.fr.trim()) {
      notify('Renseignez au minimum le nom, le résumé court et la présentation (FR).', 'error');
      return;
    }
    setSaving(true);
    try {
      const slug = sanitizeSlug(editing.slug || editing.name);
      await saveAdminProject(
        {
          ...editing,
          id: editing.id || slug,
          slug,
          shortSummary: {
            fr: editing.shortSummary.fr,
            en: editing.shortSummary.en || editing.shortSummary.fr,
          },
          presentation: {
            fr: editing.presentation.fr,
            en: editing.presentation.en || editing.presentation.fr,
          },
          objective: {
            fr: editing.objective.fr || editing.shortSummary.fr,
            en: editing.objective.en || editing.objective.fr || editing.shortSummary.fr,
          },
          realProgress: {
            fr: editing.realProgress.fr || 'En cours d’expérimentation.',
            en: editing.realProgress.en || editing.realProgress.fr || 'Under experimentation.',
          },
          maturityLabel:
            editing.maturityLabel.fr.trim().length > 0
              ? editing.maturityLabel
              : MATURITY_LABELS[editing.maturity],
        },
        ownerUid
      );
      setEditing(null);
      await onRefresh();
      notify('Projet enregistré avec succès.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur d’enregistrement du projet.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Supprimer définitivement le projet « ${name} » ?`)) return;
    try {
      await deleteAdminProject(id);
      if (editing?.id === id) setEditing(null);
      await onRefresh();
      notify('Projet supprimé.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de suppression.', 'error');
    }
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111315]">
              {editing.id ? `Modifier : ${editing.name}` : 'Nouveau projet technologique'}
            </h2>
            <p className="text-sm text-[#4B525C]">
              Choisissez « Brouillon » pour préparer le projet en privé ou « Publié » pour
              l’afficher sur le site.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] rounded-xl min-h-[44px]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl min-h-[44px]"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Enregistrement...' : 'Enregistrer le projet'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Nom du projet</span>
              <input
                type="text"
                value={editing.name}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.id ? editing.slug : sanitizeSlug(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Slug URL</span>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({...editing, slug: sanitizeSlug(e.target.value)})}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Statut de visibilité</span>
              <select
                value={editing.publishStatus}
                onChange={(e) =>
                  setEditing({...editing, publishStatus: e.target.value as PublishStatus})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              >
                <option value="published">Publié (visible sur le site)</option>
                <option value="draft">Brouillon (privé)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Plateforme</span>
              <input
                type="text"
                value={editing.platform}
                onChange={(e) => setEditing({...editing, platform: e.target.value})}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Maturité réelle</span>
              <select
                value={editing.maturity}
                onChange={(e) => {
                  const mat = e.target.value as ProjectMaturity;
                  setEditing({...editing, maturity: mat, maturityLabel: MATURITY_LABELS[mat]});
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              >
                <option value="active_development">Développement actif</option>
                <option value="prototype">Prototype</option>
                <option value="experimental">Expérimental</option>
                <option value="concept">Concept</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Ordre d’affichage</span>
              <input
                type="number"
                min={1}
                max={999}
                value={editing.orderIndex}
                onChange={(e) =>
                  setEditing({...editing, orderIndex: Number(e.target.value) || 1})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Résumé court (FR)</span>
              <textarea
                rows={2}
                value={editing.shortSummary.fr}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    shortSummary: {...editing.shortSummary, fr: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Résumé court (EN)</span>
              <textarea
                rows={2}
                value={editing.shortSummary.en}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    shortSummary: {...editing.shortSummary, en: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Présentation complète (FR)</span>
              <textarea
                rows={4}
                value={editing.presentation.fr}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    presentation: {...editing.presentation, fr: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Présentation complète (EN)</span>
              <textarea
                rows={4}
                value={editing.presentation.en}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    presentation: {...editing.presentation, en: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Objectif (FR)</span>
              <textarea
                rows={3}
                value={editing.objective.fr}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    objective: {...editing.objective, fr: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">État réel d’avancement (FR)</span>
              <textarea
                rows={3}
                value={editing.realProgress.fr}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    realProgress: {...editing.realProgress, fr: e.target.value},
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
          </div>

          {/* Screenshots */}
          <div className="pt-4 border-t border-[#E2E4E0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111315]">
                Captures / Visuels du projet
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    screenshots: [
                      ...editing.screenshots,
                      {
                        src: '',
                        alt: {fr: `${editing.name} – Visuel`, en: `${editing.name} – Visual`},
                        caption: {fr: 'Visuel conceptuel', en: 'Concept visual'},
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg"
              >
                + Ajouter un visuel
              </button>
            </div>
            {editing.screenshots.map((shot, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] items-center"
              >
                <input
                  type="text"
                  placeholder="Chemin ou URL de l’image"
                  value={shot.src}
                  onChange={(e) => {
                    const next = [...editing.screenshots];
                    next[idx] = {...next[idx], src: e.target.value};
                    setEditing({...editing, screenshots: next});
                  }}
                  className="md:col-span-6 px-3 py-2 text-xs font-mono bg-white border border-[#E2E4E0] rounded-lg min-h-[38px]"
                />
                {mediaAssets.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const next = [...editing.screenshots];
                      next[idx] = {...next[idx], src: e.target.value};
                      setEditing({...editing, screenshots: next});
                    }}
                    className="md:col-span-5 px-3 py-2 text-xs bg-white border border-[#E2E4E0] rounded-lg min-h-[38px]"
                  >
                    <option value="">Choisir depuis Mes photos...</option>
                    {mediaAssets.map((a) => (
                      <option key={a.id} value={a.src}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      screenshots: editing.screenshots.filter((_, i) => i !== idx),
                    })
                  }
                  className="md:col-span-1 p-2 rounded-lg bg-[#FEF2F2] text-[#991B1B] inline-flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Videos */}
          <div className="pt-4 border-t border-[#E2E4E0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111315]">
                Vidéos de démonstration (YouTube / liens externes)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    videos: [
                      ...editing.videos,
                      {
                        id: `vid-${Date.now()}`,
                        title: {fr: 'Démonstration vidéo', en: 'Video demonstration'},
                        description: {fr: 'Présentation fonctionnelle', en: 'Feature walkthrough'},
                        url: '',
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg"
              >
                + Ajouter une vidéo
              </button>
            </div>
            {editing.videos.map((vid, idx) => (
              <div
                key={vid.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] items-center"
              >
                <input
                  type="text"
                  placeholder="Titre vidéo (FR)"
                  value={vid.title.fr}
                  onChange={(e) => {
                    const next = [...editing.videos];
                    next[idx] = {...next[idx], title: {...next[idx].title, fr: e.target.value, en: e.target.value}};
                    setEditing({...editing, videos: next});
                  }}
                  className="md:col-span-5 px-3 py-2 text-xs bg-white border border-[#E2E4E0] rounded-lg min-h-[38px]"
                />
                <input
                  type="url"
                  placeholder="https://youtube.com/..."
                  value={vid.url}
                  onChange={(e) => {
                    const next = [...editing.videos];
                    next[idx] = {...next[idx], url: e.target.value};
                    setEditing({...editing, videos: next});
                  }}
                  className="md:col-span-6 px-3 py-2 text-xs font-mono bg-white border border-[#E2E4E0] rounded-lg min-h-[38px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      videos: editing.videos.filter((_, i) => i !== idx),
                    })
                  }
                  className="md:col-span-1 p-2 rounded-lg bg-[#FEF2F2] text-[#991B1B] inline-flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Gestion de mes réalisations et projets
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Ajoutez, modifiez ou masquez (brouillon) vos projets HIBRA sans toucher au code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createBlankProject())}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-xl min-h-[44px] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau projet</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="bg-white border border-[#E2E4E0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded font-medium ${
                    proj.publishStatus === 'published'
                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'bg-[#F1F1EE] text-[#4B525C]'
                  }`}
                >
                  {proj.publishStatus === 'published' ? 'Publié' : 'Brouillon'}
                </span>
                <span className="text-[#6C737E]">{proj.platform}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#111315]">{proj.name}</h3>
              <p className="text-sm text-[#4B525C] line-clamp-2">{proj.shortSummary.fr}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(proj)}
                className="px-4 py-2 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[42px]"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => handleDelete(proj.id, proj.name)}
                aria-label={`Supprimer ${proj.name}`}
                className="p-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] min-h-[42px]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 6: Gestion des actualités & publications (with Live Preview)
// ---------------------------------------------------------------------------
export function PublicationsModule({
  ownerUid,
  publications,
  projects,
  mediaAssets,
  onRefresh,
  notify,
}: {
  ownerUid: string;
  publications: AdminPublication[];
  projects: AdminProject[];
  mediaAssets: ManagedMediaAsset[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [editing, setEditing] = useState<AdminPublication | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const createBlankPublication = (): AdminPublication => ({
    id: '',
    slug: '',
    status: 'draft',
    category: 'actualite',
    categoryLabel: PUB_CATEGORY_LABELS.actualite,
    title: {fr: '', en: ''},
    summary: {fr: '', en: ''},
    publishedAt: new Date().toISOString().slice(0, 10),
    readingTimeMinutes: 3,
    sections: [
      {
        heading: {fr: 'Introduction', en: 'Introduction'},
        paragraphs: {fr: [''], en: ['']},
      },
    ],
    ownerUid,
  });

  const handleSave = async (overrideStatus?: PublishStatus) => {
    if (!editing) return;
    if (!editing.title.fr.trim() || !editing.summary.fr.trim()) {
      notify('Renseignez au minimum le titre et le résumé (FR).', 'error');
      return;
    }
    setSaving(true);
    try {
      const slug = sanitizeSlug(editing.slug || editing.title.fr);
      const nextStatus = overrideStatus || editing.status;
      await saveAdminPublication(
        {
          ...editing,
          id: editing.id || slug,
          slug,
          status: nextStatus,
          title: {fr: editing.title.fr, en: editing.title.en || editing.title.fr},
          summary: {fr: editing.summary.fr, en: editing.summary.en || editing.summary.fr},
          sections: editing.sections.map((s) => ({
            heading: {fr: s.heading.fr, en: s.heading.en || s.heading.fr},
            paragraphs: {
              fr: s.paragraphs.fr.filter((p) => p.trim().length > 0),
              en: (s.paragraphs.en.length > 0 ? s.paragraphs.en : s.paragraphs.fr).filter(
                (p) => p.trim().length > 0
              ),
            },
          })),
        },
        ownerUid
      );
      setEditing(null);
      setPreviewOpen(false);
      await onRefresh();
      notify(
        nextStatus === 'published'
          ? 'Publication enregistrée et mise en ligne.'
          : 'Publication enregistrée en brouillon privé.'
      );
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Supprimer définitivement « ${title} » ?`)) return;
    try {
      await deleteAdminPublication(id);
      if (editing?.id === id) setEditing(null);
      await onRefresh();
      notify('Publication supprimée.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de suppression.', 'error');
    }
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111315]">
              {editing.id ? 'Modifier la publication' : 'Nouvelle publication'}
            </h2>
            <p className="text-sm text-[#4B525C]">
              Les brouillons restent invisibles pour les visiteurs et les moteurs de recherche.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[44px]"
            >
              <Eye className="w-4 h-4" />
              <span>Prévisualiser</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 text-sm font-medium text-[#4B525C] bg-white border border-[#E2E4E0] rounded-xl min-h-[44px]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl min-h-[44px]"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Statut</span>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({...editing, status: e.target.value as PublishStatus})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              >
                <option value="draft">Brouillon (privé)</option>
                <option value="published">Publié (en ligne)</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Catégorie</span>
              <select
                value={editing.category}
                onChange={(e) => {
                  const cat = e.target.value as PublicationCategory;
                  setEditing({...editing, category: cat, categoryLabel: PUB_CATEGORY_LABELS[cat]});
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              >
                <option value="actualite">Actualité officielle</option>
                <option value="article">Article</option>
                <option value="idee-innovante">Idée innovante</option>
                <option value="recherche">Projet de recherche</option>
                <option value="analyse-tech">Analyse technologique</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Date (AAAA-MM-JJ)</span>
              <input
                type="date"
                value={editing.publishedAt}
                onChange={(e) => setEditing({...editing, publishedAt: e.target.value})}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Temps lecture (min)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={editing.readingTimeMinutes}
                onChange={(e) =>
                  setEditing({...editing, readingTimeMinutes: Number(e.target.value) || 3})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Titre (Français)</span>
              <input
                type="text"
                value={editing.title.fr}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: {...editing.title, fr: e.target.value},
                    slug: editing.id ? editing.slug : sanitizeSlug(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Titre (English)</span>
              <input
                type="text"
                value={editing.title.en}
                onChange={(e) =>
                  setEditing({...editing, title: {...editing.title, en: e.target.value}})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Slug URL permanent</span>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({...editing, slug: sanitizeSlug(e.target.value)})}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Projet associé (optionnel)</span>
              <select
                value={editing.relatedProjectSlug || ''}
                onChange={(e) =>
                  setEditing({...editing, relatedProjectSlug: e.target.value || undefined})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              >
                <option value="">Aucun projet lié</option>
                {projects.map((pr) => (
                  <option key={pr.slug} value={pr.slug}>
                    {pr.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Résumé (FR)</span>
              <textarea
                rows={3}
                value={editing.summary.fr}
                onChange={(e) =>
                  setEditing({...editing, summary: {...editing.summary, fr: e.target.value}})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Résumé (EN)</span>
              <textarea
                rows={3}
                value={editing.summary.en}
                onChange={(e) =>
                  setEditing({...editing, summary: {...editing.summary, en: e.target.value}})
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
              />
            </label>
          </div>

          {/* Cover image */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E2E4E0]">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">
                Image de couverture (optionnelle)
              </span>
              <input
                type="text"
                placeholder="Chemin / URL ou laisser vide"
                value={editing.coverImage?.src || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    coverImage: e.target.value
                      ? {
                          src: e.target.value,
                          alt: editing.coverImage?.alt || {
                            fr: editing.title.fr || 'Illustration',
                            en: editing.title.en || 'Illustration',
                          },
                        }
                      : undefined,
                  })
                }
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
              />
            </label>
            {mediaAssets.length > 0 && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">
                  Sélectionner depuis Mes photos
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setEditing({
                      ...editing,
                      coverImage: {
                        src: e.target.value,
                        alt: {
                          fr: editing.title.fr || 'Illustration',
                          en: editing.title.en || 'Illustration',
                        },
                      },
                    });
                  }}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                >
                  <option value="">Choisir une image...</option>
                  {mediaAssets.map((a) => (
                    <option key={a.id} value={a.src}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Sections */}
          <div className="pt-4 border-t border-[#E2E4E0] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111315]">Sections de l’article</h3>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    sections: [
                      ...editing.sections,
                      {
                        heading: {fr: 'Nouvelle section', en: 'New section'},
                        paragraphs: {fr: [''], en: ['']},
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg"
              >
                + Ajouter une section
              </button>
            </div>

            {editing.sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#6C737E]">Section {idx + 1}</span>
                  {editing.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sections: editing.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-[#991B1B] hover:underline"
                    >
                      Retirer
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Sous-titre (FR)"
                    value={sec.heading.fr}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = {...next[idx], heading: {...next[idx].heading, fr: e.target.value}};
                      setEditing({...editing, sections: next});
                    }}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E4E0] rounded-lg min-h-[40px]"
                  />
                  <input
                    type="text"
                    placeholder="Sous-titre (EN)"
                    value={sec.heading.en}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = {...next[idx], heading: {...next[idx].heading, en: e.target.value}};
                      setEditing({...editing, sections: next});
                    }}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E4E0] rounded-lg min-h-[40px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <textarea
                    rows={4}
                    placeholder="Paragraphes (FR) — séparez chaque paragraphe par une ligne vide"
                    value={sec.paragraphs.fr.join('\n\n')}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = {
                        ...next[idx],
                        paragraphs: {...next[idx].paragraphs, fr: e.target.value.split(/\n{2,}/)},
                      };
                      setEditing({...editing, sections: next});
                    }}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E4E0] rounded-lg"
                  />
                  <textarea
                    rows={4}
                    placeholder="Paragraphes (EN) — séparez par une ligne vide"
                    value={sec.paragraphs.en.join('\n\n')}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = {
                        ...next[idx],
                        paragraphs: {...next[idx].paragraphs, en: e.target.value.split(/\n{2,}/)},
                      };
                      setEditing({...editing, sections: next});
                    }}
                    className="px-3 py-2 text-sm bg-white border border-[#E2E4E0] rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview Modal before publishing */}
        {previewOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <div className="max-w-2xl w-full max-h-[85vh] overflow-y-auto bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-[#E2E4E0] pb-4">
                <p className="font-mono text-xs uppercase tracking-wider text-[#1D4ED8]">
                  Aperçu avant publication
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-2 rounded-lg border border-[#E2E4E0]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-[#6C737E]">
                  {editing.categoryLabel.fr} · {editing.publishedAt} · {editing.readingTimeMinutes}{' '}
                  min
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111315]">
                  {editing.title.fr || 'Sans titre'}
                </h3>
                <p className="text-base text-[#4B525C]">{editing.summary.fr}</p>
              </div>

              {editing.coverImage?.src && (
                <img
                  src={editing.coverImage.src}
                  alt={editing.title.fr}
                  className="w-full rounded-xl border border-[#E2E4E0] max-h-72 object-cover"
                />
              )}

              <div className="space-y-6">
                {editing.sections.map((s, idx) => (
                  <div key={idx} className="space-y-2">
                    <h4 className="font-display text-lg font-semibold text-[#111315]">
                      {s.heading.fr}
                    </h4>
                    {s.paragraphs.fr
                      .filter((p) => p.trim().length > 0)
                      .map((p, pIdx) => (
                        <p key={pIdx} className="text-sm text-[#2C3138] leading-relaxed">
                          {p}
                        </p>
                      ))}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-[#E2E4E0]">
                <button
                  type="button"
                  onClick={() => handleSave('draft')}
                  className="px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                >
                  Garder en brouillon
                </button>
                <button
                  type="button"
                  onClick={() => handleSave('published')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl min-h-[42px]"
                >
                  Publier maintenant
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Actualités & Publications
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Créez, prévisualisez et publiez vos articles, notes de recherche et actualités.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createBlankPublication())}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-xl min-h-[44px] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle publication</span>
        </button>
      </div>

      <div className="space-y-3">
        {publications.map((pub) => (
          <div
            key={pub.id}
            className="bg-white border border-[#E2E4E0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded font-medium ${
                    pub.status === 'published'
                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'bg-[#F1F1EE] text-[#4B525C]'
                  }`}
                >
                  {pub.status === 'published' ? 'Publié' : 'Brouillon'}
                </span>
                <span className="text-[#6C737E]">{pub.categoryLabel.fr}</span>
                <span className="font-mono text-[#6C737E]">{pub.publishedAt}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#111315]">{pub.title.fr}</h3>
              <p className="text-sm text-[#4B525C] line-clamp-2">{pub.summary.fr}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(pub)}
                className="px-4 py-2 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[42px]"
              >
                Éditer
              </button>
              <button
                type="button"
                onClick={() => handleDelete(pub.id, pub.title.fr)}
                aria-label={`Supprimer ${pub.title.fr}`}
                className="p-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] min-h-[42px]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
