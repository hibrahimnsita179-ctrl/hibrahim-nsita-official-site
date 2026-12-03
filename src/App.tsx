import {useEffect} from 'react';
import {MotionConfig} from 'motion/react';
import {LanguageProvider} from './i18n/LanguageContext';
import {RouterProvider, useRouter} from './lib/router';
import {SiteDataProvider, useSiteData} from './lib/siteData';
import {ErrorBoundary} from './components/ErrorBoundary';
import {SiteHeader} from './components/SiteHeader';
import {SiteFooter} from './components/SiteFooter';
import {HomePage} from './pages/HomePage';
import {BiographyPage} from './pages/BiographyPage';
import {ProjectsPage} from './pages/ProjectsPage';
import {SkillsPage} from './pages/SkillsPage';
import {PublicationsPage} from './pages/PublicationsPage';
import {ContactPage} from './pages/ContactPage';
import {NotFoundPage} from './pages/NotFoundPage';
import {AdminPage} from './pages/AdminPage';

function PublicLayout() {
  const {pathname} = useRouter();
  const {projects, publications, siteConfig, trackPageVisit} = useSiteData();

  useEffect(() => {
    trackPageVisit(pathname);
  }, [pathname, trackPageVisit]);

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminPage />;
  }

  let pageNode = <NotFoundPage />;
  if (pathname === '/') {
    pageNode = <HomePage />;
  } else if (pathname === '/biographie') {
    pageNode = <BiographyPage />;
  } else if (pathname === '/projets') {
    pageNode = <ProjectsPage />;
  } else if (pathname.startsWith('/projets/')) {
    const slug = pathname.replace('/projets/', '');
    const exists = projects.some((p) => p.slug === slug);
    pageNode = exists ? <ProjectsPage slug={slug} /> : <NotFoundPage />;
  } else if (pathname === '/competences') {
    pageNode = <SkillsPage />;
  } else if (pathname === '/publications') {
    pageNode = <PublicationsPage />;
  } else if (pathname.startsWith('/publications/')) {
    const slug = pathname.replace('/publications/', '');
    const exists = publications.some((p) => p.slug === slug && p.status === 'published');
    pageNode = exists ? <PublicationsPage slug={slug} /> : <NotFoundPage />;
  } else if (pathname === '/contact') {
    pageNode = <ContactPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111315]">
      <SiteHeader />
      {siteConfig.siteSettings?.maintenanceMode && (
        <div className="bg-[#111315] text-white text-xs text-center px-4 py-2">
          Mise à jour éditoriale en cours sur le site officiel de Hibrahim Nsita.
        </div>
      )}
      <main className="flex-1">{pageNode}</main>
      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <SiteDataProvider>
            <RouterProvider>
              <PublicLayout />
            </RouterProvider>
          </SiteDataProvider>
        </LanguageProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
