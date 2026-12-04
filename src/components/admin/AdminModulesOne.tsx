import {useState, type ChangeEvent} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FilePlus2,
  FolderGit2,
  ImagePlus,
  Mail,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {formatAdminError} from '../../lib/firebase';
import {resolvePublicAssetUrl} from '../../lib/assets';
import {
  compressImageToDataUrl,
  deleteMediaAssetAdmin,
  sanitizeSlug,
  saveBiographyConfig,
  saveMediaAssetAdmin,
  saveProfileConfig,
  saveSocialLinksConfig,
  seedDefaultContentToFirestore,
} from '../../lib/adminService';
import type {
  AdminProject,
  AdminPublication,
  BiographyChapter,
  ContactMessageRecord,
  DailyAnalyticsRecord,
  LocalizedText,
  ManagedMediaAsset,
  SiteConfig,
  SocialLink,
} from '../../types/content';

export type AdminModuleId =
  | 'overview'
  | 'profile'
  | 'biography'
  | 'photos'
  | 'projects'
  | 'publications'
  | 'socials'
  | 'messages'
  | 'analytics'
  | 'settings'
  | 'security';

const OFFICIAL_STATIC_PHOTOS = [
  {
    id: 'static-portrait',
    title: 'Portrait officiel — Hibrahim Nsita',
    alt: 'Hibrahim Nsita – Portrait officiel',
    src: '/src/assets/images/hibrahim_nsita_portrait_officiel.jpg',
    usage: 'portrait' as const,
  },
  {
    id: 'static-hibra-voice',
    title: 'Visuel conceptuel — HIBRA VOICE STUDIO',
    alt: 'Aperçu visuel HIBRA VOICE STUDIO sur Android',
    src: '/src/assets/images/project_hibra_voice_1796213526578.jpg',
    usage: 'project' as const,
  },
  {
    id: 'static-nsita-ai',
    title: 'Visuel conceptuel — NSITA AI',
    alt: 'Aperçu visuel NSITA AI',
    src: '/src/assets/images/project_nsita_ai_1796213526692.jpg',
    usage: 'project' as const,
  },
  {
    id: 'static-rdc-connect',
    title: 'Visuel conceptuel — RDC CONNECT',
    alt: 'Aperçu visuel RDC CONNECT',
    src: '/src/assets/images/project_rdc_connect_1796213527334.jpg',
    usage: 'project' as const,
  },
];

// ---------------------------------------------------------------------------
// Module 1: Tableau de bord général
// ---------------------------------------------------------------------------
export function OverviewModule({
  projects,
  publications,
  messages,
  analytics,
  ownerUid,
  isSyncedWithFirestore,
  onNavigate,
  onRefreshAll,
  notify,
}: {
  projects: AdminProject[];
  publications: AdminPublication[];
  messages: ContactMessageRecord[];
  analytics: DailyAnalyticsRecord[];
  ownerUid: string;
  isSyncedWithFirestore: boolean;
  onNavigate: (mod: AdminModuleId) => void;
  onRefreshAll: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [seeding, setSeeding] = useState(false);

  const publishedProjects = projects.filter((p) => p.publishStatus === 'published').length;
  const publishedPubs = publications.filter((p) => p.status === 'published').length;
  const draftPubs = publications.filter((p) => p.status === 'draft').length;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;
  const totalVisits = analytics.reduce((acc, row) => acc + (row.totalVisits || 0), 0);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultContentToFirestore(ownerUid);
      await onRefreshAll();
      notify('Contenus initiaux synchronisés avec Firestore.');
    } catch (error) {
      notify(formatAdminError(error, 'Erreur de synchronisation.'), 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Tableau de bord général
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Vue d’ensemble de votre site officiel et raccourcis de gestion.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSeed}
          disabled={seeding}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[44px] whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
          <span>
            {seeding
              ? 'Synchronisation...'
              : isSyncedWithFirestore
                ? 'Compléter les données manquantes'
                : 'Initialiser Firestore avec le site'}
          </span>
        </button>
      </div>

      {isSyncedWithFirestore && (projects.length === 0 || publications.length === 0) && (
        <div className="bg-white border border-[#1D4ED8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#111315]">
              Importation initiale incomplète détectée
            </p>
            <p className="text-xs sm:text-sm text-[#4B525C]">
              Votre verrou propriétaire et votre profil sont bien enregistrés, mais les 3 projets
              HIBRA ou les 5 publications en brouillon n’ont pas encore été importés dans
              Firestore. Appuyez sur « Compléter les données manquantes » pour finaliser l’import
              sans écraser vos contenus existants.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#111315] disabled:opacity-60 rounded-xl transition-colors min-h-[44px] whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
            <span>{seeding ? 'Importation...' : 'Compléter maintenant'}</span>
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-white border border-[#E2E4E0] hover:border-[#1D4ED8] rounded-2xl p-5 space-y-2 transition-colors"
        >
          <p className="text-xs font-medium text-[#6C737E]">Projets publiés</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {publishedProjects}
            <span className="text-sm font-normal text-[#6C737E] ml-1.5">
              / {projects.length}
            </span>
          </p>
          <p className="text-xs text-[#1D4ED8] font-medium">Gérer les projets →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('publications')}
          className="text-left bg-white border border-[#E2E4E0] hover:border-[#1D4ED8] rounded-2xl p-5 space-y-2 transition-colors"
        >
          <p className="text-xs font-medium text-[#6C737E]">Publications</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {publishedPubs}
            <span className="text-sm font-normal text-[#6C737E] ml-1.5">
              publiées · {draftPubs} brouillons
            </span>
          </p>
          <p className="text-xs text-[#1D4ED8] font-medium">Gérer les articles →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className="text-left bg-white border border-[#E2E4E0] hover:border-[#1D4ED8] rounded-2xl p-5 space-y-2 transition-colors"
        >
          <p className="text-xs font-medium text-[#6C737E]">Messages non lus</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {unreadMessages}
            <span className="text-sm font-normal text-[#6C737E] ml-1.5">
              / {messages.length} reçus
            </span>
          </p>
          <p className="text-xs text-[#1D4ED8] font-medium">Ouvrir la boîte privée →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('analytics')}
          className="text-left bg-white border border-[#E2E4E0] hover:border-[#1D4ED8] rounded-2xl p-5 space-y-2 transition-colors"
        >
          <p className="text-xs font-medium text-[#6C737E]">Visites enregistrées</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {totalVisits}
          </p>
          <p className="text-xs text-[#1D4ED8] font-medium">Voir les statistiques →</p>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#111315]">
          Actions rapides depuis mobile ou ordinateur
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('publications')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-xl transition-colors min-h-[44px]"
          >
            <Newspaper className="w-4 h-4" />
            <span>Nouvelle publication</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[44px]"
          >
            <FolderGit2 className="w-4 h-4" />
            <span>Ajouter un projet</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('photos')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[44px]"
          >
            <ImagePlus className="w-4 h-4" />
            <span>Importer une photo</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[44px]"
          >
            <Mail className="w-4 h-4" />
            <span>Lire les contacts</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 2: Gestion de mon profil
// ---------------------------------------------------------------------------
export function ProfileModule({
  siteConfig,
  mediaAssets,
  onSaved,
  notify,
}: {
  siteConfig: SiteConfig;
  mediaAssets: ManagedMediaAsset[];
  onSaved: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [fullName, setFullName] = useState(siteConfig.fullName);
  const [brandWordmark, setBrandWordmark] = useState(siteConfig.brandWordmark);
  const [officialSignature, setOfficialSignature] = useState(siteConfig.officialSignature);
  const [taglineFr, setTaglineFr] = useState(siteConfig.tagline.fr);
  const [taglineEn, setTaglineEn] = useState(siteConfig.tagline.en);
  const [visionFr, setVisionFr] = useState(siteConfig.visionStatement.fr);
  const [visionEn, setVisionEn] = useState(siteConfig.visionStatement.en);
  const [locationFr, setLocationFr] = useState(siteConfig.location.fr);
  const [locationEn, setLocationEn] = useState(siteConfig.location.en);
  const [contactEmail, setContactEmail] = useState(siteConfig.contactEmail);
  const [portraitSrc, setPortraitSrc] = useState(siteConfig.portrait.src);
  const [portraitAltFr, setPortraitAltFr] = useState(siteConfig.portrait.alt.fr);
  const [portraitAltEn, setPortraitAltEn] = useState(siteConfig.portrait.alt.en);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfileConfig({
        fullName,
        brandWordmark,
        officialSignature,
        tagline: {fr: taglineFr, en: taglineEn},
        visionStatement: {fr: visionFr, en: visionEn},
        location: {fr: locationFr, en: locationEn},
        contactEmail,
        domainUrl: siteConfig.domainUrl,
        portrait: {
          src: portraitSrc,
          alt: {fr: portraitAltFr, en: portraitAltEn},
          caption: siteConfig.portrait.caption,
        },
        seoHome: siteConfig.seoHome,
        analyticsSettings: siteConfig.analyticsSettings,
        siteSettings: siteConfig.siteSettings,
      });
      await onSaved();
      notify('Profil officiel mis à jour et publié sur le site.');
    } catch (error) {
      notify(formatAdminError(error, 'Échec de l’enregistrement.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Gestion de mon profil
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Modifiez votre présentation, vision, titre principal, localisation et portrait officiel.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl transition-colors min-h-[44px] shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Enregistrement...' : 'Enregistrer le profil'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Nom complet</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Logo texte (Wordmark)</span>
              <input
                type="text"
                value={brandWordmark}
                onChange={(e) => setBrandWordmark(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">E-mail professionnel public</span>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Signature officielle</span>
              <input
                type="text"
                value={officialSignature}
                onChange={(e) => setOfficialSignature(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Accroche / Rôle (FR)</span>
              <input
                type="text"
                value={taglineFr}
                onChange={(e) => setTaglineFr(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Accroche / Rôle (EN)</span>
              <input
                type="text"
                value={taglineEn}
                onChange={(e) => setTaglineEn(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Vision affichée à l’accueil (FR)</span>
            <textarea
              rows={3}
              value={visionFr}
              onChange={(e) => setVisionFr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Vision affichée à l’accueil (EN)</span>
            <textarea
              rows={3}
              value={visionEn}
              onChange={(e) => setVisionEn(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Localisation (FR)</span>
              <input
                type="text"
                value={locationFr}
                onChange={(e) => setLocationFr(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Localisation (EN)</span>
              <input
                type="text"
                value={locationEn}
                onChange={(e) => setLocationEn(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
          </div>
        </div>

        {/* Portrait card */}
        <div className="lg:col-span-4 bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#111315]">
            Portrait officiel
          </h3>
          <div className="aspect-[4/5] w-full rounded-xl overflow-hidden border border-[#E2E4E0] bg-[#F1F1EE]">
            <img
              src={resolvePublicAssetUrl(portraitSrc)}
              alt={portraitAltFr}
              className="w-full h-full object-cover object-top"
            />
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Source de la photo</span>
            <input
              type="text"
              value={portraitSrc}
              onChange={(e) => setPortraitSrc(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[40px]"
            />
          </label>

          {mediaAssets.length > 0 && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">
                Ou choisir depuis Mes photos
              </span>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setPortraitSrc(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
              >
                <option value="">Sélectionner une photo enregistrée...</option>
                <option value="/src/assets/images/hibrahim_nsita_portrait_officiel.jpg">
                  Portrait officiel local par défaut
                </option>
                {mediaAssets.map((asset) => (
                  <option key={asset.id} value={asset.src}>
                    {asset.title}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Texte alternatif SEO (FR)</span>
            <input
              type="text"
              value={portraitAltFr}
              onChange={(e) => setPortraitAltFr(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[40px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Texte alternatif SEO (EN)</span>
            <input
              type="text"
              value={portraitAltEn}
              onChange={(e) => setPortraitAltEn(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[40px]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 3: Gestion de ma biographie
// ---------------------------------------------------------------------------
export function BiographyModule({
  initialLead,
  initialChapters,
  onSaved,
  notify,
}: {
  initialLead: LocalizedText;
  initialChapters: BiographyChapter[];
  onSaved: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [lead, setLead] = useState<LocalizedText>(initialLead);
  const [chapters, setChapters] = useState<BiographyChapter[]>(initialChapters);
  const [saving, setSaving] = useState(false);

  const addChapter = () => {
    const nextIdx = String(chapters.length + 1).padStart(2, '0');
    setChapters((prev) => [
      ...prev,
      {
        id: `chapitre-${Date.now()}`,
        index: nextIdx,
        title: {fr: 'Nouvelle étape du parcours', en: 'New Journey Milestone'},
        context: {fr: 'Contexte ou discipline', en: 'Context or discipline'},
        narrative: {fr: 'Récit authentique...', en: 'Authentic story...'},
        keyFocus: {fr: ['Point clé 1'], en: ['Key pillar 1']},
      },
    ]);
  };

  const moveChapter = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= chapters.length) return;
    const copy = [...chapters];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setChapters(
      copy.map((c, idx) => ({
        ...c,
        index: String(idx + 1).padStart(2, '0'),
      }))
    );
  };

  const updateChapter = (index: number, patch: Partial<BiographyChapter>) => {
    setChapters((prev) => prev.map((c, idx) => (idx === index ? {...c, ...patch} : c)));
  };

  const removeChapter = (index: number) => {
    setChapters((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((c, idx) => ({...c, index: String(idx + 1).padStart(2, '0')}))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveBiographyConfig(lead, chapters);
      await onSaved();
      notify('Biographie mise à jour et publiée.');
    } catch (error) {
      notify(formatAdminError(error, 'Échec de l’enregistrement.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Gestion de ma biographie
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Modifiez l’introduction et chaque chapitre de votre parcours authentique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={addChapter}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[44px]"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Ajouter un chapitre</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl min-h-[44px]"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer la biographie'}</span>
          </button>
        </div>
      </div>

      {/* Introduction */}
      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#111315]">
          Introduction de la page Biographie
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Introduction (Français)</span>
            <textarea
              rows={3}
              value={lead.fr}
              onChange={(e) => setLead({...lead, fr: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Introduction (English)</span>
            <textarea
              rows={3}
              value={lead.en}
              onChange={(e) => setLead({...lead, en: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>
        </div>
      </div>

      {/* Chapters */}
      <div className="space-y-4">
        {chapters.map((ch, idx) => (
          <div key={ch.id} className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E4E0]">
              <p className="font-mono text-xs font-semibold text-[#1D4ED8]">
                Chapitre {ch.index}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveChapter(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Monter"
                  className="p-2 rounded-lg border border-[#E2E4E0] bg-[#F8F8F6] disabled:opacity-40"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveChapter(idx, 1)}
                  disabled={idx === chapters.length - 1}
                  aria-label="Descendre"
                  className="p-2 rounded-lg border border-[#E2E4E0] bg-[#F8F8F6] disabled:opacity-40"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeChapter(idx)}
                  aria-label="Supprimer le chapitre"
                  className="p-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Titre (FR)</span>
                <input
                  type="text"
                  value={ch.title.fr}
                  onChange={(e) =>
                    updateChapter(idx, {title: {...ch.title, fr: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Titre (EN)</span>
                <input
                  type="text"
                  value={ch.title.en}
                  onChange={(e) =>
                    updateChapter(idx, {title: {...ch.title, en: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Sous-titre / Contexte (FR)</span>
                <input
                  type="text"
                  value={ch.context.fr}
                  onChange={(e) =>
                    updateChapter(idx, {context: {...ch.context, fr: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Sous-titre / Contexte (EN)</span>
                <input
                  type="text"
                  value={ch.context.en}
                  onChange={(e) =>
                    updateChapter(idx, {context: {...ch.context, en: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[42px]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Récit (FR)</span>
                <textarea
                  rows={4}
                  value={ch.narrative.fr}
                  onChange={(e) =>
                    updateChapter(idx, {narrative: {...ch.narrative, fr: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">Récit (EN)</span>
                <textarea
                  rows={4}
                  value={ch.narrative.en}
                  onChange={(e) =>
                    updateChapter(idx, {narrative: {...ch.narrative, en: e.target.value}})
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">
                  Axes clés (1 par ligne, FR)
                </span>
                <textarea
                  rows={3}
                  value={ch.keyFocus.fr.join('\n')}
                  onChange={(e) =>
                    updateChapter(idx, {
                      keyFocus: {...ch.keyFocus, fr: e.target.value.split('\n')},
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B525C]">
                  Axes clés (1 par ligne, EN)
                </span>
                <textarea
                  rows={3}
                  value={ch.keyFocus.en.join('\n')}
                  onChange={(e) =>
                    updateChapter(idx, {
                      keyFocus: {...ch.keyFocus, en: e.target.value.split('\n')},
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 4: Gestion des photos (0 USD Free Spark Strategy)
// ---------------------------------------------------------------------------
export function PhotosModule({
  ownerUid,
  siteConfig,
  mediaAssets,
  onReloadMedia,
  onSavedProfile,
  notify,
}: {
  ownerUid: string;
  siteConfig: SiteConfig;
  mediaAssets: ManagedMediaAsset[];
  onReloadMedia: () => Promise<void>;
  onSavedProfile: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [title, setTitle] = useState('');
  const [alt, setAlt] = useState('');
  const [usage, setUsage] = useState<'portrait' | 'project' | 'publication' | 'gallery'>('gallery');
  const [externalUrl, setExternalUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const {dataUrl, sizeBytes} = await compressImageToDataUrl(file);
      const cleanTitle = title.trim() || file.name.replace(/\.[^.]+$/, '') || 'Photo HIBRA';
      const cleanAlt = alt.trim() || cleanTitle;
      await saveMediaAssetAdmin(
        {
          title: cleanTitle,
          alt: cleanAlt,
          usage,
          src: dataUrl,
          sizeBytes,
        },
        ownerUid
      );
      setTitle('');
      setAlt('');
      await onReloadMedia();
      notify(`Photo compressée (${Math.round(sizeBytes / 1024)} Ko) et enregistrée sans frais.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur lors du traitement image.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddExternalUrl = async () => {
    if (!externalUrl.trim()) {
      notify('Veuillez saisir une URL https:// ou un chemin /src/assets/...', 'error');
      return;
    }
    setUploading(true);
    try {
      await saveMediaAssetAdmin(
        {
          title: title.trim() || 'Image externe',
          alt: alt.trim() || title.trim() || 'Visuel Hibrahim Nsita',
          usage,
          src: externalUrl.trim(),
          sizeBytes: 0,
        },
        ownerUid
      );
      setExternalUrl('');
      setTitle('');
      setAlt('');
      await onReloadMedia();
      notify('Référence photo ajoutée à votre photothèque.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSetAsPortrait = async (src: string, assetAlt: string) => {
    try {
      await saveProfileConfig({
        ...siteConfig,
        portrait: {
          src,
          alt: {fr: assetAlt || 'Hibrahim Nsita – Portrait officiel', en: assetAlt || 'Hibrahim Nsita – Official Portrait'},
          caption: siteConfig.portrait.caption,
        },
      });
      await onSavedProfile();
      notify('Portrait officiel mis à jour avec cette photo.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de mise à jour portrait.', 'error');
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await deleteMediaAssetAdmin(id);
      await onReloadMedia();
      notify('Photo supprimée de la photothèque Firestore.');
    } catch (error) {
      notify(formatAdminError(error, 'Erreur de suppression.'), 'error');
    }
  };

  const handleCopySrc = async (id: string, src: string) => {
    try {
      await navigator.clipboard.writeText(src);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      notify('Copie impossible sur ce navigateur.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111315]">Gestion des photos</h2>
        <p className="text-sm text-[#4B525C] mt-1">
          Mode 100 % gratuit (Spark 0 USD) : importez depuis votre téléphone avec compression
          automatique (≤ 340 Ko) ou référencez un visuel local / HTTPS sans activer Cloud Storage payant.
        </p>
      </div>

      {/* Upload / Add Box */}
      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Titre de la photo</span>
            <input
              type="text"
              placeholder="Ex : Portrait conférence Kinshasa"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Description alt SEO</span>
            <input
              type="text"
              placeholder="Ex : Hibrahim Nsita – Portrait officiel"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Usage</span>
            <select
              value={usage}
              onChange={(e) =>
                setUsage(e.target.value as 'portrait' | 'project' | 'publication' | 'gallery')
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            >
              <option value="gallery">Galerie générale</option>
              <option value="portrait">Portrait officiel</option>
              <option value="project">Capture de projet</option>
              <option value="publication">Couverture d’article</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl bg-[#111315] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer transition-colors min-h-[48px]">
            <Upload className="w-4 h-4" />
            <span>
              {uploading ? 'Compression & envoi...' : 'Importer depuis téléphone / PC'}
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Ou coller une URL https://..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[48px]"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={handleAddExternalUrl}
              className="px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[48px] whitespace-nowrap"
            >
              Ajouter URL
            </button>
          </div>
        </div>
      </div>

      {/* Saved Firestore Media */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-[#111315]">
          Photothèque Firestore ({mediaAssets.length})
        </h3>
        {mediaAssets.length === 0 ? (
          <p className="text-sm text-[#4B525C] bg-white border border-[#E2E4E0] rounded-2xl p-6">
            Aucune photo importée dans Firestore pour le moment. Les visuels locaux ci-dessous sont
            actifs.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mediaAssets.map((asset) => (
              <div
                key={asset.id}
                className="bg-white border border-[#E2E4E0] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F1F1EE]">
                  <img
                    src={resolvePublicAssetUrl(asset.src)}
                    alt={asset.alt}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-[#111315]">{asset.title}</p>
                    <p className="text-xs text-[#6C737E] mt-0.5">
                      Usage : {asset.usage}
                      {asset.sizeBytes ? ` · ${Math.round(asset.sizeBytes / 1024)} Ko` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetAsPortrait(asset.src, asset.alt)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg min-h-[38px]"
                    >
                      Définir portrait
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySrc(asset.id, asset.src)}
                      className="px-3 py-2 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg min-h-[38px] inline-flex items-center gap-1"
                    >
                      {copiedId === asset.id ? (
                        <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Source</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAsset(asset.id)}
                      aria-label="Supprimer cette photo"
                      className="p-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] min-h-[38px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Built-in local assets */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-[#111315]">
          Visuels locaux intégrés au site
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFICIAL_STATIC_PHOTOS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E2E4E0] rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F1F1EE]">
                <img
                  src={resolvePublicAssetUrl(item.src)}
                  alt={item.alt}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 space-y-2">
                <p className="text-xs font-semibold text-[#111315]">{item.title}</p>
                <button
                  type="button"
                  onClick={() => handleSetAsPortrait(item.src, item.alt)}
                  className="w-full px-3 py-2 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-lg min-h-[38px]"
                >
                  Utiliser comme portrait
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 7: Gestion des réseaux sociaux
// ---------------------------------------------------------------------------
export function SocialsModule({
  initialLinks,
  onSaved,
  notify,
}: {
  initialLinks: SocialLink[];
  onSaved: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [links, setLinks] = useState<SocialLink[]>(() => {
    const base = [...initialLinks];
    if (!base.some((l) => l.id === 'whatsapp')) {
      base.push({id: 'whatsapp', platform: 'WhatsApp', handle: '', url: ''});
    }
    return base;
  });
  const [saving, setSaving] = useState(false);

  const updateLink = (idx: number, patch: Partial<SocialLink>) => {
    setLinks((prev) => prev.map((l, i) => (i === idx ? {...l, ...patch} : l)));
  };

  const addCustomSocial = () => {
    setLinks((prev) => [
      ...prev,
      {id: `reseau-${Date.now()}`, platform: 'Nouveau réseau', handle: '', url: ''},
    ]);
  };

  const removeLink = (idx: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSocialLinksConfig(
        links.map((l) => ({
          ...l,
          id: sanitizeSlug(l.id || l.platform) || 'social',
        }))
      );
      await onSaved();
      notify('Réseaux sociaux mis à jour sur tout le site.');
    } catch (error) {
      notify(formatAdminError(error, 'Échec de l’enregistrement.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Gestion des réseaux sociaux
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Tout réseau avec une URL vide reste automatiquement masqué sur le site public (ex :
            WhatsApp prêt pour une activation future).
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addCustomSocial}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un réseau</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl min-h-[44px]"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer les réseaux'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {links.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="bg-white border border-[#E2E4E0] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <label className="md:col-span-3 block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Plateforme</span>
              <input
                type="text"
                value={item.platform}
                onChange={(e) => updateLink(idx, {platform: e.target.value})}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="md:col-span-3 block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">Nom affiché / Identifiant</span>
              <input
                type="text"
                value={item.handle}
                onChange={(e) => updateLink(idx, {handle: e.target.value})}
                placeholder="Ex : @hibrahimnsita-q3r"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <label className="md:col-span-5 block space-y-1.5">
              <span className="text-xs font-medium text-[#4B525C]">
                URL complète (laisser vide pour masquer)
              </span>
              <input
                type="url"
                value={item.url}
                onChange={(e) => updateLink(idx, {url: e.target.value})}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
              />
            </label>
            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeLink(idx)}
                aria-label="Supprimer ce réseau"
                className="p-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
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
