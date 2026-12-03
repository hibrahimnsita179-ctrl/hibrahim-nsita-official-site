import {useState, type ChangeEvent} from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Mail,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {AUTHORIZED_OWNER_EMAIL} from '../../lib/firebase';
import {
  createBackupSnapshotAdmin,
  deleteBackupSnapshotAdmin,
  deleteContactMessageAdmin,
  restoreBackupPayloadAdmin,
  saveProfileConfig,
  updateContactMessageStatusAdmin,
} from '../../lib/adminService';
import type {
  AdminProject,
  AdminPublication,
  BackupSnapshotRecord,
  BiographyChapter,
  ContactMessageRecord,
  ContactMessageStatus,
  DailyAnalyticsRecord,
  LocalizedText,
  SiteBackupPayload,
  SiteConfig,
} from '../../types/content';

function formatTimestamp(ts: unknown): string {
  if (!ts) return 'Date récente';
  const seconds = (ts as {seconds?: number}).seconds;
  if (typeof seconds === 'number') {
    return new Date(seconds * 1000).toLocaleString('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Date récente';
}

// ---------------------------------------------------------------------------
// Module 8: Gestion des demandes de contact (Private Inbox)
// ---------------------------------------------------------------------------
export function MessagesModule({
  messages,
  onRefresh,
  notify,
}: {
  messages: ContactMessageRecord[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [filter, setFilter] = useState<'all' | ContactMessageStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  const handleStatusChange = async (id: string, status: ContactMessageStatus) => {
    setBusyId(id);
    try {
      await updateContactMessageStatusAdmin(id, status);
      await onRefresh();
      notify('Statut du message mis à jour.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de mise à jour.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer définitivement ce message de contact ?')) return;
    setBusyId(id);
    try {
      await deleteContactMessageAdmin(id);
      await onRefresh();
      notify('Message supprimé.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de suppression.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Demandes de contact privées
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Messages envoyés via la page Contact. Seul votre compte propriétaire peut les lire.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#F1F1EE] border border-[#E2E4E0]">
          {(
            [
              ['all', 'Tous'],
              ['unread', 'Non lus'],
              ['read', 'Lus'],
              ['archived', 'Archivés'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg min-h-[36px] ${
                filter === key ? 'bg-white text-[#111315] shadow-xs' : 'text-[#4B525C]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-8 text-center text-sm text-[#4B525C]">
          Aucun message dans cette vue pour le moment.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <article
              key={msg.id}
              className={`bg-white border rounded-2xl p-5 sm:p-6 space-y-4 ${
                msg.status === 'unread' ? 'border-[#1D4ED8]' : 'border-[#E2E4E0]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#E2E4E0]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded ${
                        msg.status === 'unread'
                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                          : msg.status === 'archived'
                            ? 'bg-[#F1F1EE] text-[#6C737E]'
                            : 'bg-[#F8F8F6] text-[#111315]'
                      }`}
                    >
                      {msg.status === 'unread'
                        ? 'Non lu'
                        : msg.status === 'archived'
                          ? 'Archivé'
                          : 'Lu'}
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-[#111315]">
                      {msg.subject}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B525C]">
                    De <strong className="text-[#111315]">{msg.senderName}</strong> ·{' '}
                    <span className="font-mono text-[#1D4ED8]">{msg.senderEmail}</span>
                  </p>
                </div>

                <p className="text-xs font-mono text-[#6C737E] shrink-0">
                  {formatTimestamp(msg.submittedAt)}
                </p>
              </div>

              <p className="text-sm text-[#2C3138] whitespace-pre-wrap leading-relaxed">
                {msg.message}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href={`mailto:${encodeURIComponent(msg.senderEmail)}?subject=${encodeURIComponent(
                    `Re: ${msg.subject}`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg min-h-[38px]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Répondre par e-mail</span>
                </a>
                {msg.status !== 'read' && (
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => handleStatusChange(msg.id, 'read')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg min-h-[38px]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Marquer comme lu</span>
                  </button>
                )}
                {msg.status !== 'archived' && (
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => handleStatusChange(msg.id, 'archived')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4B525C] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg min-h-[38px]"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Archiver</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === msg.id}
                  onClick={() => handleDelete(msg.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg min-h-[38px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 9: Statistiques du site (Real Firestore Counters — Zero Fabrication)
// ---------------------------------------------------------------------------
export function AnalyticsModule({
  analytics,
  gaMeasurementId,
  onRefresh,
}: {
  analytics: DailyAnalyticsRecord[];
  gaMeasurementId?: string;
  onRefresh: () => Promise<void>;
}) {
  const [refreshing, setRefreshing] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayVisits = analytics.find((d) => d.dateKey === todayKey)?.totalVisits || 0;
  const totalVisits = analytics.reduce((sum, d) => sum + (d.totalVisits || 0), 0);

  const pageTotals: Record<string, number> = {};
  const sourceTotals: Record<string, number> = {};

  for (const day of analytics) {
    for (const [k, v] of Object.entries(day.pageCounts || {})) {
      pageTotals[k] = (pageTotals[k] || 0) + Number(v || 0);
    }
    for (const [k, v] of Object.entries(day.sourceCounts || {})) {
      sourceTotals[k] = (sourceTotals[k] || 0) + Number(v || 0);
    }
  }

  const topPages = Object.entries(pageTotals).sort((a, b) => b[1] - a[1]);
  const topSources = Object.entries(sourceTotals).sort((a, b) => b[1] - a[1]);
  const recentDays = analytics.slice(0, 14);
  const maxDayVisits = Math.max(1, ...recentDays.map((d) => d.totalVisits || 0));

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Statistiques réelles du site
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Compteurs agrégés sans cookies ni traceurs intrusifs (zéro donnée inventée).
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] rounded-xl min-h-[44px]"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Actualiser</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-5 space-y-1">
          <p className="text-xs text-[#6C737E]">Visites aujourd’hui ({todayKey})</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {todayVisits}
          </p>
        </div>
        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-5 space-y-1">
          <p className="text-xs text-[#6C737E]">Total visites enregistrées</p>
          <p className="font-display text-3xl font-bold text-[#111315] tabular-nums">
            {totalVisits}
          </p>
        </div>
        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-5 space-y-1">
          <p className="text-xs text-[#6C737E]">Google Analytics 4 (optionnel)</p>
          <p className="font-mono text-sm font-semibold text-[#111315]">
            {gaMeasurementId ? gaMeasurementId : 'Non configuré (mode interne actif)'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-[#111315]">
            Évolution sur les 14 derniers jours mesurés
          </h3>
          {recentDays.length === 0 ? (
            <p className="text-sm text-[#4B525C]">
              Aucune visite publique comptabilisée pour le moment. Les visites des visiteurs
              apparaîtront ici automatiquement.
            </p>
          ) : (
            <div className="space-y-3">
              {recentDays.map((day) => {
                const pct = Math.round(((day.totalVisits || 0) / maxDayVisits) * 100);
                return (
                  <div key={day.dateKey} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#4B525C]">{day.dateKey}</span>
                      <span className="font-mono font-semibold text-[#111315] tabular-nums">
                        {day.totalVisits}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1F1EE] overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#111315]">
              Pages les plus consultées
            </h3>
            {topPages.length === 0 ? (
              <p className="text-sm text-[#4B525C]">Aucune page mesurée.</p>
            ) : (
              <ul className="divide-y divide-[#E2E4E0]">
                {topPages.map(([page, count]) => (
                  <li key={page} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-mono text-[#111315]">/{page === 'home' ? '' : page}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1D4ED8]">
                      {count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#111315]">
              Sources de visites
            </h3>
            {topSources.length === 0 ? (
              <p className="text-sm text-[#4B525C]">Aucune source enregistrée.</p>
            ) : (
              <ul className="divide-y divide-[#E2E4E0]">
                {topSources.map(([source, count]) => (
                  <li key={source} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="capitalize text-[#111315]">{source}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#111315]">
                      {count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 10: Paramètres généraux (SEO, Domaine, GA4, Maintenance)
// ---------------------------------------------------------------------------
export function SettingsModule({
  siteConfig,
  onSaved,
  notify,
}: {
  siteConfig: SiteConfig;
  onSaved: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [domainUrl, setDomainUrl] = useState(siteConfig.domainUrl || '');
  const [seoTitleFr, setSeoTitleFr] = useState(
    siteConfig.seoHome?.title.fr || 'Hibrahim Nsita — Créateur, Développeur & Enseignant'
  );
  const [seoTitleEn, setSeoTitleEn] = useState(
    siteConfig.seoHome?.title.en || 'Hibrahim Nsita — Creator, Developer & Educator'
  );
  const [seoDescFr, setSeoDescFr] = useState(
    siteConfig.seoHome?.description.fr ||
      'Site officiel de Hibrahim Nsita à Kinshasa, RDC : biologie médicale, enseignement des sciences, développement Android, IA et projets HIBRA.'
  );
  const [seoDescEn, setSeoDescEn] = useState(
    siteConfig.seoHome?.description.en ||
      'Official website of Hibrahim Nsita in Kinshasa, DRC: medical biology, science education, Android development, AI, and HIBRA projects.'
  );
  const [gaMeasurementId, setGaMeasurementId] = useState(
    siteConfig.analyticsSettings?.gaMeasurementId || ''
  );
  const [respectDnt, setRespectDnt] = useState(
    siteConfig.analyticsSettings?.respectDnt ?? true
  );
  const [maintenanceMode, setMaintenanceMode] = useState(
    siteConfig.siteSettings?.maintenanceMode ?? false
  );
  const [showPublicationsOnHome, setShowPublicationsOnHome] = useState(
    siteConfig.siteSettings?.showPublicationsOnHome ?? true
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfileConfig({
        ...siteConfig,
        domainUrl,
        seoHome: {
          title: {fr: seoTitleFr, en: seoTitleEn},
          description: {fr: seoDescFr, en: seoDescEn},
        },
        analyticsSettings: {
          gaMeasurementId,
          respectDnt,
        },
        siteSettings: {
          maintenanceMode,
          showPublicationsOnHome,
        },
      });
      await onSaved();
      notify('Paramètres généraux et SEO enregistrés.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111315]">
            Paramètres généraux & SEO
          </h2>
          <p className="text-sm text-[#4B525C] mt-1">
            Configurez le domaine canonique, les métadonnées SEO, Google Analytics et les options
            d’affichage.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}</span>
        </button>
      </div>

      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">
              Nom de domaine officiel (pour liens canoniques SEO)
            </span>
            <input
              type="url"
              placeholder="https://hibrahimnsita.com"
              value={domainUrl}
              onChange={(e) => setDomainUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">
              ID Google Analytics 4 (optionnel, ex : G-XXXXXXXXXX)
            </span>
            <input
              type="text"
              placeholder="G-..."
              value={gaMeasurementId}
              onChange={(e) => setGaMeasurementId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E2E4E0]">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Titre SEO Accueil (FR)</span>
            <input
              type="text"
              value={seoTitleFr}
              onChange={(e) => setSeoTitleFr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Titre SEO Accueil (EN)</span>
            <input
              type="text"
              value={seoTitleEn}
              onChange={(e) => setSeoTitleEn(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Description SEO Accueil (FR)</span>
            <textarea
              rows={2}
              value={seoDescFr}
              onChange={(e) => setSeoDescFr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#4B525C]">Description SEO Accueil (EN)</span>
            <textarea
              rows={2}
              value={seoDescEn}
              onChange={(e) => setSeoDescEn(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl"
            />
          </label>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#E2E4E0]">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={respectDnt}
              onChange={(e) => setRespectDnt(e.target.checked)}
              className="h-4 w-4 accent-[#1D4ED8]"
            />
            <span className="text-sm text-[#111315]">
              Respecter « Do Not Track » des navigateurs pour le comptage analytique
            </span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={showPublicationsOnHome}
              onChange={(e) => setShowPublicationsOnHome(e.target.checked)}
              className="h-4 w-4 accent-[#1D4ED8]"
            />
            <span className="text-sm text-[#111315]">
              Afficher la section « Publications récentes » sur la page d’accueil
            </span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="h-4 w-4 accent-[#DC2626]"
            />
            <span className="text-sm text-[#111315]">
              Afficher un bandeau d’information « Mise à jour en cours » sur le site public
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Module 11: Sécurité, Session & Sauvegardes / Restauration
// ---------------------------------------------------------------------------
export function SecurityBackupsModule({
  ownerUid,
  siteConfig,
  biographyLead,
  biographyChapters,
  projects,
  publications,
  backups,
  onRefreshBackups,
  onRefreshAll,
  onSignOut,
  notify,
}: {
  ownerUid: string;
  siteConfig: SiteConfig;
  biographyLead: LocalizedText;
  biographyChapters: BiographyChapter[];
  projects: AdminProject[];
  publications: AdminPublication[];
  backups: BackupSnapshotRecord[];
  onRefreshBackups: () => Promise<void>;
  onRefreshAll: () => Promise<void>;
  onSignOut: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [label, setLabel] = useState(
    `Sauvegarde ${new Date().toISOString().slice(0, 10)}`
  );
  const [busy, setBusy] = useState(false);

  const buildCurrentPayload = (): SiteBackupPayload => ({
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      fullName: siteConfig.fullName,
      brandWordmark: siteConfig.brandWordmark,
      officialSignature: siteConfig.officialSignature,
      tagline: siteConfig.tagline,
      visionStatement: siteConfig.visionStatement,
      location: siteConfig.location,
      domainUrl: siteConfig.domainUrl,
      contactEmail: siteConfig.contactEmail,
      portrait: siteConfig.portrait,
      seoHome: siteConfig.seoHome,
      analyticsSettings: siteConfig.analyticsSettings,
      siteSettings: siteConfig.siteSettings,
    },
    biography: {
      lead: biographyLead,
      chapters: biographyChapters,
    },
    socials: siteConfig.socialLinks,
    projects,
    publications,
  });

  const handleCreateSnapshot = async () => {
    setBusy(true);
    try {
      const payload = buildCurrentPayload();
      await createBackupSnapshotAdmin(label || 'Sauvegarde HIBRA', payload, ownerUid);
      await onRefreshBackups();
      notify('Instantané enregistré dans Firestore.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadJson = () => {
    const payload = buildCurrentPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hibra-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Fichier JSON de sauvegarde téléchargé.');
  };

  const handleRestoreSnapshot = async (snap: BackupSnapshotRecord) => {
    if (
      !window.confirm(
        `Restaurer l’état complet depuis « ${snap.label} » ? Les contenus actuels seront remplacés par cette sauvegarde.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await restoreBackupPayloadAdmin(snap.payload, ownerUid);
      await onRefreshAll();
      notify('Site restauré depuis la sauvegarde sélectionnée.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de restauration.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteBackupPayload;
      if (!parsed.profile || !parsed.biography || !Array.isArray(parsed.projects)) {
        throw new Error('Format de fichier JSON invalide.');
      }
      await restoreBackupPayloadAdmin(parsed, ownerUid);
      await onRefreshAll();
      notify('Sauvegarde JSON importée et restaurée dans Firestore.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Import impossible.', 'error');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleDeleteSnapshot = async (id: string) => {
    setBusy(true);
    try {
      await deleteBackupSnapshotAdmin(id);
      await onRefreshBackups();
      notify('Sauvegarde supprimée.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Erreur de suppression.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111315]">
          Sécurité, Session & Sauvegardes
        </h2>
        <p className="text-sm text-[#4B525C] mt-1">
          Vérification du verrou propriétaire UID, gestion de session et sauvegarde/restauration
          complète.
        </p>
      </div>

      {/* Security Summary */}
      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-[#111315]">
              Verrou propriétaire actif (UID + Google Auth vérifié)
            </h3>
            <p className="text-xs sm:text-sm text-[#4B525C]">
              Compte autorisé : <span className="font-mono text-[#111315]">{AUTHORIZED_OWNER_EMAIL}</span>
            </p>
            <p className="text-xs text-[#6C737E] font-mono break-all">
              UID verrouillé : {ownerUid}
            </p>
          </div>
        </div>

        <ul className="text-xs sm:text-sm text-[#4B525C] space-y-1.5 pt-3 border-t border-[#E2E4E0]">
          <li>— /system/owner_lock et /admins/{'{uid}'} immuables côté client.</li>
          <li>— Brouillons de projets et publications inaccessibles aux visiteurs.</li>
          <li>— Boîte de messages de contact privée (lecture/suppression réservée à votre UID).</li>
          <li>— Route /admin exclue de l’indexation SEO (noindex, nofollow).</li>
        </ul>

        <div className="pt-2">
          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2.5 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl min-h-[44px]"
          >
            Fermer la session HIBRA ADMIN
          </button>
        </div>
      </div>

      {/* Create & Export Backups */}
      <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#111315]">
          Sauvegarde & Restauration
        </h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nom de la sauvegarde"
            className="flex-1 px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E2E4E0] rounded-xl min-h-[44px]"
          />
          <button
            type="button"
            disabled={busy}
            onClick={handleCreateSnapshot}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-xl min-h-[44px] whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>Créer un instantané Firestore</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[44px] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exporter JSON</span>
          </button>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[44px] cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4" />
            <span>Importer JSON</span>
            <input
              type="file"
              accept="application/json"
              disabled={busy}
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>

        {/* Snapshot list */}
        <div className="space-y-3 pt-4 border-t border-[#E2E4E0]">
          <h4 className="text-xs font-semibold text-[#6C737E]">
            Instantanés enregistrés ({backups.length})
          </h4>
          {backups.length === 0 ? (
            <p className="text-sm text-[#4B525C]">
              Aucun instantané Firestore créé pour le moment.
            </p>
          ) : (
            <div className="space-y-2.5">
              {backups.map((snap) => (
                <div
                  key={snap.id}
                  className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#111315]">{snap.label}</p>
                    <p className="text-xs font-mono text-[#6C737E]">
                      {formatTimestamp(snap.createdAt)} · {snap.payload.projects.length} projets ·{' '}
                      {snap.payload.publications.length} publications
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRestoreSnapshot(snap)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg min-h-[38px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restaurer</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteSnapshot(snap.id)}
                      aria-label="Supprimer l’instantané"
                      className="p-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] min-h-[38px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
