export type Locale = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface LocalizedList {
  fr: string[];
  en: string[];
}

export interface MediaAsset {
  src: string;
  alt: LocalizedText;
  caption?: LocalizedText;
}

export interface ProjectVideo {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  url: string;
  duration?: string;
}

export type ProjectMaturity =
  | 'concept'
  | 'prototype'
  | 'active_development'
  | 'experimental';

export type PublishStatus = 'draft' | 'published';

export interface Project {
  slug: string;
  name: string;
  ecosystem?: string;
  platform: string;
  publishStatus?: PublishStatus;
  category: LocalizedText;
  maturity: ProjectMaturity;
  maturityLabel: LocalizedText;
  shortSummary: LocalizedText;
  presentation: LocalizedText;
  objective: LocalizedText;
  features: {
    label: LocalizedText;
    status: 'implemented' | 'in_progress' | 'experimental';
    statusLabel: LocalizedText;
  }[];
  realProgress: LocalizedText;
  futureEvolutions: LocalizedList;
  screenshots: MediaAsset[];
  videos: ProjectVideo[];
  schemaCategory: string;
  operatingSystem: string;
  orderIndex?: number;
}

export interface AdminProject extends Project {
  id: string;
  publishStatus: PublishStatus;
  orderIndex: number;
  ownerUid: string;
}

export type SkillGroupType = 'professional' | 'interest';

export interface SkillDomain {
  id: string;
  group: SkillGroupType;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  focusAreas: LocalizedList;
}

export interface BiographyChapter {
  id: string;
  index: string;
  title: LocalizedText;
  context: LocalizedText;
  narrative: LocalizedText;
  keyFocus: LocalizedList;
}

export type PublicationCategory =
  | 'article'
  | 'idee-innovante'
  | 'recherche'
  | 'analyse-tech'
  | 'actualite';

export interface Publication {
  slug: string;
  status: PublishStatus;
  category: PublicationCategory;
  categoryLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  publishedAt: string;
  readingTimeMinutes: number;
  sections: {
    heading: LocalizedText;
    paragraphs: LocalizedList;
  }[];
  coverImage?: MediaAsset;
  relatedProjectSlug?: string;
}

export interface AdminPublication extends Publication {
  id: string;
  ownerUid: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface SeoHomeConfig {
  title: LocalizedText;
  description: LocalizedText;
}

export interface AnalyticsSettingsConfig {
  gaMeasurementId?: string;
  respectDnt: boolean;
}

export interface SiteGeneralSettings {
  maintenanceMode: boolean;
  showPublicationsOnHome: boolean;
}

export interface SiteConfig {
  fullName: string;
  brandWordmark: string;
  officialSignature: string;
  tagline: LocalizedText;
  visionStatement: LocalizedText;
  location: LocalizedText;
  countryCode: string;
  domainUrl: string;
  contactEmail: string;
  optionalFormEndpoint: string;
  portrait: MediaAsset;
  socialLinks: SocialLink[];
  seoHome?: SeoHomeConfig;
  analyticsSettings?: AnalyticsSettingsConfig;
  siteSettings?: SiteGeneralSettings;
}

export interface ManagedMediaAsset {
  id: string;
  title: string;
  alt: string;
  usage: 'portrait' | 'project' | 'publication' | 'gallery';
  src: string;
  sizeBytes?: number;
  ownerUid: string;
  createdAt?: unknown;
}

export type ContactMessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  recipientEmail: string;
  status: ContactMessageStatus;
  submittedAt?: unknown;
}

export interface DailyAnalyticsRecord {
  dateKey: string;
  ownerEmail: string;
  totalVisits: number;
  pageCounts: Record<string, number>;
  sourceCounts: Record<string, number>;
  updatedAt?: unknown;
}

export interface SiteBackupPayload {
  version: number;
  exportedAt: string;
  profile: Omit<SiteConfig, 'socialLinks' | 'countryCode' | 'optionalFormEndpoint'>;
  biography: {
    lead: LocalizedText;
    chapters: BiographyChapter[];
  };
  socials: SocialLink[];
  projects: Project[];
  publications: Publication[];
}

export interface BackupSnapshotRecord {
  id: string;
  label: string;
  ownerUid: string;
  payload: SiteBackupPayload;
  createdAt?: unknown;
}
