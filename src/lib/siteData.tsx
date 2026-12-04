import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {AUTHORIZED_OWNER_EMAIL, OperationType, db, handleFirestoreError} from './firebase';
import {siteConfig as defaultSiteConfig} from '../data/siteConfig';
import {biographyChapters as defaultBiographyChapters} from '../data/biography';
import {projects as defaultProjects} from '../data/projects';
import {publications as defaultPublications} from '../data/publications';
import type {
  BiographyChapter,
  LocalizedText,
  Project,
  Publication,
  SiteConfig,
  SocialLink,
} from '../types/content';

export const DEFAULT_BIOGRAPHY_LEAD: LocalizedText = {
  fr: 'Un parcours construit entre la rigueur scientifique de la biologie médicale, la pédagogie des sciences et la création logicielle à Kinshasa.',
  en: 'A path shaped by medical biology training, science teaching experience, and independent software creation in Kinshasa.',
};

interface SiteDataContextValue {
  siteConfig: SiteConfig;
  biographyLead: LocalizedText;
  biographyChapters: BiographyChapter[];
  projects: Project[];
  publications: Publication[];
  isLoading: boolean;
  isSyncedWithFirestore: boolean;
  reloadPublicData: () => Promise<void>;
  submitVisitorContactMessage: (input: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  trackPageVisit: (pathname: string) => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function sanitizeRouteKey(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname === '/biographie') return 'biographie';
  if (pathname === '/projets') return 'projets';
  if (pathname.startsWith('/projets/')) return 'projet_detail';
  if (pathname === '/competences') return 'competences';
  if (pathname === '/publications') return 'publications';
  if (pathname.startsWith('/publications/')) return 'publication_detail';
  if (pathname === '/contact') return 'contact';
  return 'other';
}

function detectTrafficSource(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'direct';
  try {
    const refUrl = new URL(document.referrer);
    if (refUrl.origin === window.location.origin) return 'direct';
    const host = refUrl.hostname.toLowerCase();
    if (host.includes('google.')) return 'google';
    if (host.includes('bing.')) return 'bing';
    if (host.includes('youtube.') || host.includes('youtu.be')) return 'youtube';
    if (host.includes('facebook.') || host.includes('fb.')) return 'facebook';
    return 'referral';
  } catch {
    return 'direct';
  }
}

export function SiteDataProvider({children}: {children: ReactNode}) {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig);
  const [biographyLead, setBiographyLead] = useState<LocalizedText>(DEFAULT_BIOGRAPHY_LEAD);
  const [biographyChapters, setBiographyChapters] =
    useState<BiographyChapter[]>(defaultBiographyChapters);
  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [publications, setPublications] = useState<Publication[]>(defaultPublications);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncedWithFirestore, setIsSyncedWithFirestore] = useState<boolean>(false);

  const reloadPublicData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [profileSnap, bioSnap, socialsSnap] = await Promise.all([
        getDoc(doc(db, 'site_content', 'profile')),
        getDoc(doc(db, 'site_content', 'biography')),
        getDoc(doc(db, 'site_content', 'socials')),
      ]);

      const firestoreInitialized = profileSnap.exists();
      setIsSyncedWithFirestore(firestoreInitialized);

      let mergedConfig: SiteConfig = {...defaultSiteConfig};

      if (profileSnap.exists()) {
        const p = profileSnap.data() as Partial<SiteConfig>;
        mergedConfig = {
          ...mergedConfig,
          fullName: p.fullName || mergedConfig.fullName,
          brandWordmark: p.brandWordmark || mergedConfig.brandWordmark,
          officialSignature: p.officialSignature || mergedConfig.officialSignature,
          tagline: p.tagline || mergedConfig.tagline,
          visionStatement: p.visionStatement || mergedConfig.visionStatement,
          location: p.location || mergedConfig.location,
          domainUrl: p.domainUrl || mergedConfig.domainUrl,
          contactEmail: p.contactEmail || mergedConfig.contactEmail,
          portrait: p.portrait || mergedConfig.portrait,
          seoHome: p.seoHome,
          analyticsSettings: p.analyticsSettings,
          siteSettings: p.siteSettings,
        };
      }

      if (socialsSnap.exists()) {
        const sData = socialsSnap.data() as {links?: SocialLink[]};
        if (Array.isArray(sData.links)) {
          mergedConfig = {
            ...mergedConfig,
            socialLinks: sData.links,
          };
        }
      }

      setSiteConfig(mergedConfig);

      if (bioSnap.exists()) {
        const bData = bioSnap.data() as {
          lead?: LocalizedText;
          chapters?: BiographyChapter[];
        };
        if (bData.lead) setBiographyLead(bData.lead);
        if (Array.isArray(bData.chapters)) setBiographyChapters(bData.chapters);
      } else {
        setBiographyLead(DEFAULT_BIOGRAPHY_LEAD);
        setBiographyChapters(defaultBiographyChapters);
      }

      if (firestoreInitialized) {
        const [projSnap, pubSnap] = await Promise.all([
          getDocs(query(collection(db, 'projects'), where('publishStatus', '==', 'published'))),
          getDocs(query(collection(db, 'publications'), where('status', '==', 'published'))),
        ]);

        const liveProjects: Project[] = projSnap.docs
          .map((d) => d.data() as Project)
          .sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));

        const livePublications: Publication[] = pubSnap.docs
          .map((d) => d.data() as Publication)
          .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

        setProjects(liveProjects.length > 0 ? liveProjects : defaultProjects);
        setPublications(livePublications.length > 0 ? livePublications : defaultPublications);
      } else {
        setProjects(defaultProjects);
        setPublications(defaultPublications);
      }
    } catch (error) {
      // Preserve public site availability cleanly if Firestore is temporarily unreachable
      console.warn('Chargement Firestore public en repli local :', error);
      setSiteConfig(defaultSiteConfig);
      setBiographyLead(DEFAULT_BIOGRAPHY_LEAD);
      setBiographyChapters(defaultBiographyChapters);
      setProjects(defaultProjects);
      setPublications(defaultPublications);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadPublicData();
  }, [reloadPublicData]);

  // Optional GA4 injection if configured in HIBRA ADMIN and DNT is not enabled
  useEffect(() => {
    const gaId = siteConfig.analyticsSettings?.gaMeasurementId?.trim() || '';
    const respectDnt = siteConfig.analyticsSettings?.respectDnt ?? true;
    const dntActive =
      typeof navigator !== 'undefined' &&
      (navigator.doNotTrack === '1' || (window as unknown as {doNotTrack?: string}).doNotTrack === '1');

    if (!gaId || !/^G-[A-Z0-9]{4,20}$/.test(gaId) || (respectDnt && dntActive)) {
      return;
    }

    const scriptId = 'hibra-ga4-script';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.id = 'hibra-ga4-init';
    inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`;
    document.head.appendChild(inline);
  }, [siteConfig.analyticsSettings?.gaMeasurementId, siteConfig.analyticsSettings?.respectDnt]);

  const submitVisitorContactMessage = useCallback(
    async (input: {
      senderName: string;
      senderEmail: string;
      subject: string;
      message: string;
    }) => {
      const senderName = input.senderName.trim().slice(0, 100);
      const senderEmail = input.senderEmail.trim().slice(0, 160);
      const subject = input.subject.trim().slice(0, 160);
      const message = input.message.trim().slice(0, 4000);

      if (
        senderName.length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) ||
        subject.length < 2 ||
        message.length < 5
      ) {
        throw new Error('INVALID_CONTACT_FIELDS');
      }

      const lastSentKey = 'hibrahim_contact_last_sent';
      try {
        const lastSentRaw = window.localStorage.getItem(lastSentKey);
        if (lastSentRaw) {
          const elapsed = Date.now() - Number(lastSentRaw);
          if (!Number.isNaN(elapsed) && elapsed < 45_000) {
            throw new Error('RATE_LIMIT_COOLDOWN');
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message === 'RATE_LIMIT_COOLDOWN') {
          throw err;
        }
      }

      const cleanId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const path = `contact_messages/${cleanId}`;
      try {
        await setDoc(doc(db, 'contact_messages', cleanId), {
          senderName,
          senderEmail,
          subject,
          message,
          recipientEmail: AUTHORIZED_OWNER_EMAIL,
          status: 'unread',
          submittedAt: serverTimestamp(),
        });
        try {
          window.localStorage.setItem(lastSentKey, String(Date.now()));
        } catch {
          // Ignore storage quota issues
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const trackPageVisit = useCallback(
    (pathname: string) => {
      if (typeof window === 'undefined' || pathname.startsWith('/admin')) return;

      const respectDnt = siteConfig.analyticsSettings?.respectDnt ?? true;
      const dntActive =
        navigator.doNotTrack === '1' ||
        (window as unknown as {doNotTrack?: string}).doNotTrack === '1';
      if (respectDnt && dntActive) return;

      const now = new Date();
      const dateKey = now.toISOString().slice(0, 10);
      const pageKey = sanitizeRouteKey(pathname);
      const sessionDedupeKey = `hibra_visit_${dateKey}_${pageKey}`;

      try {
        if (window.sessionStorage.getItem(sessionDedupeKey)) return;
        window.sessionStorage.setItem(sessionDedupeKey, '1');
      } catch {
        // Proceed if sessionStorage is restricted
      }

      const sourceKey = detectTrafficSource();
      const analyticsRef = doc(db, 'analytics_daily', dateKey);

      void setDoc(
        analyticsRef,
        {
          dateKey,
          ownerEmail: AUTHORIZED_OWNER_EMAIL,
          totalVisits: increment(1),
          pageCounts: {
            [pageKey]: increment(1),
          },
          sourceCounts: {
            [sourceKey]: increment(1),
          },
          updatedAt: serverTimestamp(),
        },
        {merge: true}
      ).catch(() => {
        // Never disrupt visitor UX if analytics increment fails or is offline
      });
    },
    [siteConfig.analyticsSettings?.respectDnt]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      siteConfig,
      biographyLead,
      biographyChapters,
      projects,
      publications,
      isLoading,
      isSyncedWithFirestore,
      reloadPublicData,
      submitVisitorContactMessage,
      trackPageVisit,
    }),
    [
      siteConfig,
      biographyLead,
      biographyChapters,
      projects,
      publications,
      isLoading,
      isSyncedWithFirestore,
      reloadPublicData,
      submitVisitorContactMessage,
      trackPageVisit,
    ]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
