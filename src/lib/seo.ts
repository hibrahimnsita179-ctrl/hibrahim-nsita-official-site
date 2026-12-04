import {useEffect} from 'react';
import {siteConfig as defaultSiteConfig} from '../data/siteConfig';
import {getBasePath} from './assets';
import type {Locale, Project, Publication, SiteConfig} from '../types/content';

export interface RouteSeoMeta {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'profile' | 'article';
  image?: string;
  noIndex?: boolean;
  project?: Project;
  publication?: Publication;
  config?: SiteConfig;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function resolveOrigin(config: SiteConfig): string {
  if (config.domainUrl && config.domainUrl.trim().length > 0) {
    return config.domainUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${getBasePath()}`;
  }
  return getBasePath();
}

function resolveAssetUrl(origin: string, src: string): string {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  const basePath = getBasePath();
  let cleanSrc = src.startsWith('/') ? src : `/${src}`;
  if (basePath && origin.endsWith(basePath) && cleanSrc.startsWith(`${basePath}/`)) {
    cleanSrc = cleanSrc.slice(basePath.length);
  }
  return `${origin}${cleanSrc}`;
}

export function usePageSeo(meta: RouteSeoMeta, locale: Locale) {
  useEffect(() => {
    const activeConfig = meta.config || defaultSiteConfig;
    const origin = resolveOrigin(activeConfig);
    const fullUrl = `${origin}${meta.path === '/' ? '/' : meta.path}`;
    const rawImage = meta.image || activeConfig.portrait.src;
    const imageUrl = resolveAssetUrl(origin, rawImage);
    const isAdminRoute = meta.path.startsWith('/admin');

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta(
      'name',
      'robots',
      isAdminRoute
        ? 'noindex, nofollow'
        : meta.noIndex
          ? 'noindex, follow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:type', meta.ogType || 'website');
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:locale', locale === 'fr' ? 'fr_CD' : 'en_US');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertLink('canonical', fullUrl);

    if (isAdminRoute) {
      const ldScript = document.getElementById('schema-org-dynamic');
      if (ldScript) ldScript.textContent = '';
      return;
    }

    // Dynamic JSON-LD Schema.org update per route
    const personEntity = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: activeConfig.fullName,
      alternateName: activeConfig.brandWordmark,
      jobTitle: activeConfig.tagline[locale],
      description: activeConfig.visionStatement[locale],
      url: `${origin}/`,
      image: resolveAssetUrl(origin, activeConfig.portrait.src),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kinshasa',
        addressCountry: activeConfig.countryCode,
      },
      sameAs: activeConfig.socialLinks
        .map((s) => s.url)
        .filter((url) => url.trim().length > 0),
      knowsAbout: [
        'Biologie médicale',
        'Enseignement des sciences de la vie et de la Terre',
        'Développement Android',
        'Intelligence artificielle',
        'Technologies audio et mastering vocal',
      ],
    };

    const graph: Record<string, unknown>[] = [personEntity];

    if (meta.path === '/') {
      graph.push({
        '@type': 'ProfilePage',
        '@id': `${origin}/#profilepage`,
        url: fullUrl,
        name: meta.title,
        inLanguage: locale,
        mainEntity: {'@id': `${origin}/#person`},
      });
    }

    if (meta.project) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: meta.project.name,
        operatingSystem: meta.project.operatingSystem,
        applicationCategory: meta.project.schemaCategory,
        description: meta.project.presentation[locale],
        url: fullUrl,
        image: meta.project.screenshots[0]
          ? resolveAssetUrl(origin, meta.project.screenshots[0].src)
          : undefined,
        author: {'@id': `${origin}/#person`},
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      });
    }

    if (meta.publication) {
      graph.push({
        '@type': 'Article',
        headline: meta.publication.title[locale],
        description: meta.publication.summary[locale],
        datePublished: meta.publication.publishedAt,
        inLanguage: locale,
        mainEntityOfPage: fullUrl,
        author: {'@id': `${origin}/#person`},
        publisher: {'@id': `${origin}/#person`},
        image: meta.publication.coverImage
          ? resolveAssetUrl(origin, meta.publication.coverImage.src)
          : resolveAssetUrl(origin, activeConfig.portrait.src),
      });
    }

    if (meta.path !== '/') {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: activeConfig.fullName,
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.title,
            item: fullUrl,
          },
        ],
      });
    }

    let ldScript = document.getElementById('schema-org-dynamic') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'schema-org-dynamic';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [meta.title, meta.description, meta.path, meta.ogType, meta.image, meta.noIndex, meta.project, meta.publication, meta.config, locale]);
}
