import {useCallback, useEffect, useState} from 'react';
import {type User, onAuthStateChanged, signOut} from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  FolderGit2,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Share2,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import {auth, formatAdminError} from '../lib/firebase';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import {Link} from '../lib/router';
import {
  type OwnerAuthState,
  checkOwnerStatus,
  fetchAllProjectsAdmin,
  fetchAllPublicationsAdmin,
  fetchAnalyticsDailyAdmin,
  fetchBackupsAdmin,
  fetchContactMessagesAdmin,
  fetchMediaAssetsAdmin,
} from '../lib/adminService';
import {AdminAuthGate} from '../components/admin/AdminAuthGate';
import {
  type AdminModuleId,
  BiographyModule,
  OverviewModule,
  PhotosModule,
  ProfileModule,
  SocialsModule,
} from '../components/admin/AdminModulesOne';
import {ProjectsModule, PublicationsModule} from '../components/admin/AdminModulesTwo';
import {
  AnalyticsModule,
  MessagesModule,
  SecurityBackupsModule,
  SettingsModule,
} from '../components/admin/AdminModulesThree';
import type {
  AdminProject,
  AdminPublication,
  BackupSnapshotRecord,
  ContactMessageRecord,
  DailyAnalyticsRecord,
  ManagedMediaAsset,
} from '../types/content';

const NAV_ITEMS: {id: AdminModuleId; label: string; icon: typeof LayoutDashboard}[] = [
  {id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard},
  {id: 'profile', label: 'Mon profil', icon: UserIcon},
  {id: 'biography', label: 'Ma biographie', icon: BookOpen},
  {id: 'photos', label: 'Mes photos', icon: ImageIcon},
  {id: 'projects', label: 'Projets & réalisations', icon: FolderGit2},
  {id: 'publications', label: 'Publications & actus', icon: Newspaper},
  {id: 'socials', label: 'Réseaux sociaux', icon: Share2},
  {id: 'messages', label: 'Messages reçus', icon: Mail},
  {id: 'analytics', label: 'Statistiques', icon: BarChart3},
  {id: 'settings', label: 'Paramètres généraux', icon: Settings},
  {id: 'security', label: 'Sécurité & sauvegardes', icon: Shield},
];

export function AdminPage() {
  usePageSeo(
    {
      title: 'HIBRA ADMIN — Espace propriétaire privé',
      description: 'Administration privée réservée au propriétaire du site Hibrahim Nsita.',
      path: '/admin',
      noIndex: true,
    },
    'fr'
  );

  const {
    siteConfig,
    biographyLead,
    biographyChapters,
    isSyncedWithFirestore,
    reloadPublicData,
  } = useSiteData();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [ownerState, setOwnerState] = useState<OwnerAuthState | null>(null);
  const [activeModule, setActiveModule] = useState<AdminModuleId>('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [publications, setPublications] = useState<AdminPublication[]>([]);
  const [mediaAssets, setMediaAssets] = useState<ManagedMediaAsset[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [analytics, setAnalytics] = useState<DailyAnalyticsRecord[]>([]);
  const [backups, setBackups] = useState<BackupSnapshotRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [toast, setToast] = useState<{text: string; type: 'success' | 'error'} | null>(null);

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToast({text, type});
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4500);
  }, []);

  const verifyUser = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setOwnerState(null);
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const status = await checkOwnerStatus(currentUser);
      setOwnerState(status);
    } catch (error) {
      console.error('Erreur vérification propriétaire :', error);
      setOwnerState({status: 'unauthorized', reason: 'wrong_email'});
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      void verifyUser(u);
    });
    return () => unsubscribe();
  }, [verifyUser]);

  const loadAdminData = useCallback(
    async (uid: string) => {
      setDataLoading(true);
      try {
        const [projList, pubList, mediaList, msgList, analyticsList, backupList] =
          await Promise.all([
            fetchAllProjectsAdmin(uid),
            fetchAllPublicationsAdmin(uid),
            fetchMediaAssetsAdmin(uid),
            fetchContactMessagesAdmin(),
            fetchAnalyticsDailyAdmin(),
            fetchBackupsAdmin(uid),
          ]);
        setProjects(projList);
        setPublications(pubList);
        setMediaAssets(mediaList);
        setMessages(msgList);
        setAnalytics(analyticsList);
        setBackups(backupList);
      } catch (error) {
        notify(
          formatAdminError(error, 'Erreur lors du chargement des données.'),
          'error'
        );
      } finally {
        setDataLoading(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    if (ownerState?.status === 'verified_owner') {
      void loadAdminData(ownerState.uid);
    }
  }, [ownerState, loadAdminData]);

  const refreshAll = useCallback(async () => {
    await reloadPublicData();
    if (ownerState?.status === 'verified_owner') {
      await loadAdminData(ownerState.uid);
    }
  }, [reloadPublicData, ownerState, loadAdminData]);

  const handleSignOut = async () => {
    await signOut(auth);
    setOwnerState(null);
  };

  if (authLoading || !user || ownerState?.status !== 'verified_owner') {
    return (
      <AdminAuthGate
        user={user}
        authLoading={authLoading}
        ownerState={ownerState}
        onClaimCompleted={async () => {
          if (user) {
            await verifyUser(user);
            await reloadPublicData();
          }
        }}
      />
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const activeNavItem = NAV_ITEMS.find((n) => n.id === activeModule);

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111315] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#E2E4E0] min-h-screen sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center justify-between border-b border-[#E2E4E0]">
          <span className="font-display text-base font-bold tracking-tight text-[#111315]">
            HIBRA ADMIN
          </span>
          <span className="font-mono text-[11px] text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded">
            Privé
          </span>
        </div>

        <nav aria-label="Modules HIBRA ADMIN" className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[42px] ${
                  active
                    ? 'bg-[#111315] text-white'
                    : 'text-[#4B525C] hover:bg-[#F8F8F6] hover:text-[#111315]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'messages' && unreadCount > 0 && (
                  <span
                    className={`font-mono text-xs px-1.5 py-0.5 rounded tabular-nums ${
                      active ? 'bg-[#1D4ED8] text-white' : 'bg-[#EFF6FF] text-[#1D4ED8]'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E4E0] space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl min-h-[40px]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Voir le site public</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl min-h-[40px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer for TECNO Camon 30 / Android */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-[#E2E4E0] px-4 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Ouvrir le menu d’administration"
          className="w-11 h-11 rounded-xl border border-[#E2E4E0] bg-[#F8F8F6] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="text-center truncate">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6C737E]">
            HIBRA ADMIN
          </p>
          <p className="font-display text-sm font-semibold text-[#111315] truncate">
            {activeNavItem?.label}
          </p>
        </div>

        <Link
          to="/"
          aria-label="Voir le site public"
          className="w-11 h-11 rounded-xl border border-[#E2E4E0] bg-[#F8F8F6] flex items-center justify-center"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      </header>

      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#E2E4E0]">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#E2E4E0]">
              <span className="font-display text-base font-bold text-[#111315]">
                HIBRA ADMIN
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-10 h-10 rounded-xl border border-[#E2E4E0] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl text-sm font-medium min-h-[44px] ${
                      active ? 'bg-[#111315] text-white' : 'text-[#4B525C] hover:bg-[#F8F8F6]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'messages' && unreadCount > 0 && (
                      <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#1D4ED8] text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#E2E4E0] space-y-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl min-h-[44px]"
              >
                <LogOut className="w-4 h-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="hidden lg:flex items-center justify-between px-8 h-16 bg-white border-b border-[#E2E4E0]">
          <div className="flex items-center gap-2 text-sm text-[#4B525C]">
            <span className="font-mono text-xs text-[#6C737E]">HIBRA ADMIN</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#111315]">{activeNavItem?.label}</span>
          </div>
          <p className="font-mono text-xs text-[#6C737E]">{user.email}</p>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1120px] w-full mx-auto space-y-6">
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`p-4 rounded-xl border text-sm font-medium ${
                toast.type === 'success'
                  ? 'bg-white border-[#1D4ED8] text-[#111315]'
                  : 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
              }`}
            >
              {toast.text}
            </div>
          )}

          {dataLoading && (
            <div className="p-3 rounded-xl bg-white border border-[#E2E4E0] text-xs text-[#6C737E]">
              Synchronisation des données Firestore...
            </div>
          )}

          {activeModule === 'overview' && (
            <OverviewModule
              projects={projects}
              publications={publications}
              messages={messages}
              analytics={analytics}
              ownerUid={ownerState.uid}
              isSyncedWithFirestore={isSyncedWithFirestore}
              onNavigate={setActiveModule}
              onRefreshAll={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'profile' && (
            <ProfileModule
              siteConfig={siteConfig}
              mediaAssets={mediaAssets}
              onSaved={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'biography' && (
            <BiographyModule
              initialLead={biographyLead}
              initialChapters={biographyChapters}
              onSaved={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'photos' && (
            <PhotosModule
              ownerUid={ownerState.uid}
              siteConfig={siteConfig}
              mediaAssets={mediaAssets}
              onReloadMedia={() => loadAdminData(ownerState.uid)}
              onSavedProfile={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'projects' && (
            <ProjectsModule
              ownerUid={ownerState.uid}
              projects={projects}
              mediaAssets={mediaAssets}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'publications' && (
            <PublicationsModule
              ownerUid={ownerState.uid}
              publications={publications}
              projects={projects}
              mediaAssets={mediaAssets}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'socials' && (
            <SocialsModule
              initialLinks={siteConfig.socialLinks}
              onSaved={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'messages' && (
            <MessagesModule
              messages={messages}
              onRefresh={() => loadAdminData(ownerState.uid)}
              notify={notify}
            />
          )}

          {activeModule === 'analytics' && (
            <AnalyticsModule
              analytics={analytics}
              gaMeasurementId={siteConfig.analyticsSettings?.gaMeasurementId}
              onRefresh={() => loadAdminData(ownerState.uid)}
            />
          )}

          {activeModule === 'settings' && (
            <SettingsModule
              siteConfig={siteConfig}
              onSaved={refreshAll}
              notify={notify}
            />
          )}

          {activeModule === 'security' && (
            <SecurityBackupsModule
              ownerUid={ownerState.uid}
              siteConfig={siteConfig}
              biographyLead={biographyLead}
              biographyChapters={biographyChapters}
              projects={projects}
              publications={publications}
              backups={backups}
              onRefreshBackups={() => loadAdminData(ownerState.uid)}
              onRefreshAll={refreshAll}
              onSignOut={handleSignOut}
              notify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
