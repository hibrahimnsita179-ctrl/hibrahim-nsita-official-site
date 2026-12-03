import {type User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {AUTHORIZED_OWNER_EMAIL, OperationType, db, handleFirestoreError} from './firebase';
import {siteConfig as defaultSiteConfig} from '../data/siteConfig';
import {biographyChapters as defaultBiographyChapters} from '../data/biography';
import {projects as defaultProjects} from '../data/projects';
import {publications as defaultPublications} from '../data/publications';
import {DEFAULT_BIOGRAPHY_LEAD} from './siteData';
import type {
  AdminProject,
  AdminPublication,
  BackupSnapshotRecord,
  BiographyChapter,
  ContactMessageRecord,
  ContactMessageStatus,
  DailyAnalyticsRecord,
  LocalizedText,
  ManagedMediaAsset,
  Project,
  Publication,
  SiteBackupPayload,
  SiteConfig,
  SocialLink,
} from '../types/content';

export type OwnerAuthState =
  | {status: 'unauthorized'; reason: 'wrong_email' | 'unverified_email'}
  | {status: 'unclaimed'}
  | {status: 'locked_to_other_uid'; lockedUid: string}
  | {status: 'verified_owner'; uid: string};

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function isOwnerEmailVerified(user: User | null): boolean {
  return Boolean(
    user &&
      user.email?.toLowerCase() === AUTHORIZED_OWNER_EMAIL &&
      user.emailVerified === true
  );
}

export async function checkOwnerStatus(user: User): Promise<OwnerAuthState> {
  if (user.email?.toLowerCase() !== AUTHORIZED_OWNER_EMAIL) {
    return {status: 'unauthorized', reason: 'wrong_email'};
  }
  if (!user.emailVerified) {
    return {status: 'unauthorized', reason: 'unverified_email'};
  }

  try {
    const lockSnap = await getDoc(doc(db, 'system', 'owner_lock'));
    if (!lockSnap.exists()) {
      return {status: 'unclaimed'};
    }
    const lockData = lockSnap.data() as {ownerUid?: string; ownerEmail?: string};
    if (lockData.ownerUid !== user.uid || lockData.ownerEmail !== AUTHORIZED_OWNER_EMAIL) {
      return {status: 'locked_to_other_uid', lockedUid: lockData.ownerUid || 'unknown'};
    }

    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (!adminSnap.exists()) {
      return {status: 'locked_to_other_uid', lockedUid: lockData.ownerUid};
    }

    return {status: 'verified_owner', uid: user.uid};
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'system/owner_lock');
  }
}

export async function claimOwnerLockAndSeed(
  user: User,
  seedInitialData: boolean
): Promise<void> {
  if (!isOwnerEmailVerified(user)) {
    throw new Error('Compte non autorisé pour le verrouillage propriétaire.');
  }

  let existingLock;
  let existingAdmin;
  try {
    existingLock = await getDoc(doc(db, 'system', 'owner_lock'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'system/owner_lock');
  }
  try {
    existingAdmin = await getDoc(doc(db, 'admins', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
  }

  if (existingLock.exists()) {
    const lockData = existingLock.data() as {ownerUid?: string; ownerEmail?: string};
    if (lockData.ownerUid !== user.uid || lockData.ownerEmail !== AUTHORIZED_OWNER_EMAIL) {
      throw new Error('L’espace propriétaire est déjà verrouillé sur un autre identifiant UID.');
    }
    if (!existingAdmin.exists()) {
      throw new Error('Fiche administrateur introuvable pour ce verrou propriétaire.');
    }
  } else {
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'system', 'owner_lock'), {
        ownerUid: user.uid,
        ownerEmail: AUTHORIZED_OWNER_EMAIL,
        lockedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'admins', user.uid), {
        uid: user.uid,
        email: AUTHORIZED_OWNER_EMAIL,
        role: 'owner',
        claimedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'system/owner_lock');
    }
  }

  if (seedInitialData) {
    await seedDefaultContentToFirestore(user.uid);
  }
}

export async function seedDefaultContentToFirestore(ownerUid: string): Promise<void> {
  let existingProfile;
  try {
    existingProfile = await getDoc(doc(db, 'site_content', 'profile'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_content/profile');
  }

  if (!existingProfile.exists()) {
    await saveProfileConfig({
      fullName: defaultSiteConfig.fullName,
      brandWordmark: defaultSiteConfig.brandWordmark,
      officialSignature: defaultSiteConfig.officialSignature,
      tagline: defaultSiteConfig.tagline,
      visionStatement: defaultSiteConfig.visionStatement,
      location: defaultSiteConfig.location,
      contactEmail: defaultSiteConfig.contactEmail,
      domainUrl: defaultSiteConfig.domainUrl,
      portrait: defaultSiteConfig.portrait,
      seoHome: {
        title: {
          fr: 'Hibrahim Nsita — Créateur, Développeur & Enseignant',
          en: 'Hibrahim Nsita — Creator, Developer & Educator',
        },
        description: {
          fr: 'Site officiel de Hibrahim Nsita à Kinshasa, RDC : biologie médicale, enseignement des sciences, développement Android, IA et projets HIBRA.',
          en: 'Official website of Hibrahim Nsita in Kinshasa, DRC: medical biology, science education, Android development, AI, and HIBRA projects.',
        },
      },
      analyticsSettings: {
        gaMeasurementId: '',
        respectDnt: true,
      },
      siteSettings: {
        maintenanceMode: false,
        showPublicationsOnHome: true,
      },
    });
  }

  let existingBio;
  try {
    existingBio = await getDoc(doc(db, 'site_content', 'biography'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_content/biography');
  }

  if (!existingBio.exists()) {
    await saveBiographyConfig(DEFAULT_BIOGRAPHY_LEAD, defaultBiographyChapters);
  }

  let existingSocials;
  try {
    existingSocials = await getDoc(doc(db, 'site_content', 'socials'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_content/socials');
  }

  if (!existingSocials.exists()) {
    await saveSocialLinksConfig(defaultSiteConfig.socialLinks);
  }

  const existingProjects = await fetchAllProjectsAdmin(ownerUid);
  const existingProjectIds = new Set(existingProjects.map((p) => p.id || p.slug));

  for (let i = 0; i < defaultProjects.length; i += 1) {
    const proj = defaultProjects[i];
    if (!existingProjectIds.has(proj.slug)) {
      await saveAdminProject(
        {
          ...proj,
          id: proj.slug,
          publishStatus: 'published',
          orderIndex: i + 1,
        },
        ownerUid
      );
    }
  }

  const existingPublications = await fetchAllPublicationsAdmin(ownerUid);
  const existingPublicationIds = new Set(existingPublications.map((p) => p.id || p.slug));

  for (const pub of defaultPublications) {
    if (!existingPublicationIds.has(pub.slug)) {
      await saveAdminPublication(
        {
          ...pub,
          id: pub.slug,
        },
        ownerUid
      );
    }
  }
}

export async function saveProfileConfig(
  payload: Omit<SiteConfig, 'socialLinks' | 'countryCode' | 'optionalFormEndpoint'>
): Promise<void> {
  const path = 'site_content/profile';
  const cleanPortrait: Record<string, unknown> = {
    src: payload.portrait.src.slice(0, 480000),
    alt: {
      fr: payload.portrait.alt.fr.slice(0, 300),
      en: payload.portrait.alt.en.slice(0, 300),
    },
  };
  if (payload.portrait.caption) {
    cleanPortrait.caption = {
      fr: payload.portrait.caption.fr.slice(0, 400),
      en: payload.portrait.caption.en.slice(0, 400),
    };
  }

  const docBody: Record<string, unknown> = {
    fullName: payload.fullName.trim().slice(0, 120),
    brandWordmark: payload.brandWordmark.trim().slice(0, 120),
    officialSignature: payload.officialSignature.trim().slice(0, 200),
    tagline: {
      fr: payload.tagline.fr.trim().slice(0, 300),
      en: payload.tagline.en.trim().slice(0, 300),
    },
    visionStatement: {
      fr: payload.visionStatement.fr.trim().slice(0, 600),
      en: payload.visionStatement.en.trim().slice(0, 600),
    },
    location: {
      fr: payload.location.fr.trim().slice(0, 200),
      en: payload.location.en.trim().slice(0, 200),
    },
    contactEmail: payload.contactEmail.trim().slice(0, 160),
    domainUrl: (payload.domainUrl || '').trim().slice(0, 250),
    portrait: cleanPortrait,
    updatedAt: serverTimestamp(),
  };

  if (payload.seoHome) {
    docBody.seoHome = {
      title: {
        fr: payload.seoHome.title.fr.trim().slice(0, 160),
        en: payload.seoHome.title.en.trim().slice(0, 160),
      },
      description: {
        fr: payload.seoHome.description.fr.trim().slice(0, 320),
        en: payload.seoHome.description.en.trim().slice(0, 320),
      },
    };
  }
  if (payload.analyticsSettings) {
    docBody.analyticsSettings = {
      gaMeasurementId: (payload.analyticsSettings.gaMeasurementId || '').trim().slice(0, 40),
      respectDnt: Boolean(payload.analyticsSettings.respectDnt),
    };
  }
  if (payload.siteSettings) {
    docBody.siteSettings = {
      maintenanceMode: Boolean(payload.siteSettings.maintenanceMode),
      showPublicationsOnHome: Boolean(payload.siteSettings.showPublicationsOnHome),
    };
  }

  try {
    await setDoc(doc(db, 'site_content', 'profile'), docBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveBiographyConfig(
  lead: LocalizedText,
  chapters: BiographyChapter[]
): Promise<void> {
  const path = 'site_content/biography';
  const cleanChapters = chapters.slice(0, 25).map((ch, idx) => ({
    id: sanitizeSlug(ch.id || ch.title.fr || `chapitre-${idx + 1}`) || `chapitre-${idx + 1}`,
    index: (ch.index || String(idx + 1).padStart(2, '0')).slice(0, 10),
    title: {fr: ch.title.fr.trim().slice(0, 200), en: ch.title.en.trim().slice(0, 200)},
    context: {fr: ch.context.fr.trim().slice(0, 240), en: ch.context.en.trim().slice(0, 240)},
    narrative: {fr: ch.narrative.fr.trim().slice(0, 3000), en: ch.narrative.en.trim().slice(0, 3000)},
    keyFocus: {
      fr: ch.keyFocus.fr.map((s) => s.trim().slice(0, 400)).filter(Boolean).slice(0, 12),
      en: ch.keyFocus.en.map((s) => s.trim().slice(0, 400)).filter(Boolean).slice(0, 12),
    },
  }));

  try {
    await setDoc(doc(db, 'site_content', 'biography'), {
      lead: {fr: lead.fr.trim().slice(0, 800), en: lead.en.trim().slice(0, 800)},
      chapters: cleanChapters,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSocialLinksConfig(links: SocialLink[]): Promise<void> {
  const path = 'site_content/socials';
  const cleanLinks = links.slice(0, 12).map((item) => ({
    id: sanitizeSlug(item.id || item.platform).slice(0, 40) || 'social',
    platform: item.platform.trim().slice(0, 80),
    handle: item.handle.trim().slice(0, 120),
    url: item.url.trim().slice(0, 300),
  }));

  try {
    await setDoc(doc(db, 'site_content', 'socials'), {
      links: cleanLinks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllProjectsAdmin(ownerUid: string): Promise<AdminProject[]> {
  const path = 'projects';
  try {
    const snap = await getDocs(
      query(collection(db, 'projects'), where('ownerUid', '==', ownerUid))
    );
    return snap.docs
      .map((d) => ({...(d.data() as AdminProject), id: d.id}))
      .sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAdminProject(
  project: Project & {id?: string; publishStatus?: 'draft' | 'published'; orderIndex?: number},
  ownerUid: string
): Promise<string> {
  const slug = sanitizeSlug(project.slug || project.name);
  const docId = sanitizeSlug(project.id || slug);
  const path = `projects/${docId}`;

  const docBody = {
    slug,
    name: project.name.trim().slice(0, 120),
    ecosystem: (project.ecosystem || 'HIBRA').trim().slice(0, 60),
    platform: project.platform.trim().slice(0, 120),
    publishStatus: project.publishStatus || 'published',
    maturity: project.maturity,
    category: {
      fr: project.category.fr.trim().slice(0, 160),
      en: project.category.en.trim().slice(0, 160),
    },
    maturityLabel: {
      fr: project.maturityLabel.fr.trim().slice(0, 160),
      en: project.maturityLabel.en.trim().slice(0, 160),
    },
    shortSummary: {
      fr: project.shortSummary.fr.trim().slice(0, 500),
      en: project.shortSummary.en.trim().slice(0, 500),
    },
    presentation: {
      fr: project.presentation.fr.trim().slice(0, 2500),
      en: project.presentation.en.trim().slice(0, 2500),
    },
    objective: {
      fr: project.objective.fr.trim().slice(0, 1500),
      en: project.objective.en.trim().slice(0, 1500),
    },
    features: (project.features || []).slice(0, 20),
    realProgress: {
      fr: project.realProgress.fr.trim().slice(0, 2500),
      en: project.realProgress.en.trim().slice(0, 2500),
    },
    futureEvolutions: {
      fr: (project.futureEvolutions?.fr || []).map((s) => s.trim().slice(0, 400)).filter(Boolean).slice(0, 20),
      en: (project.futureEvolutions?.en || []).map((s) => s.trim().slice(0, 400)).filter(Boolean).slice(0, 20),
    },
    screenshots: (project.screenshots || []).slice(0, 8).map((shot) => ({
      src: shot.src.slice(0, 480000),
      alt: {fr: shot.alt.fr.slice(0, 300), en: shot.alt.en.slice(0, 300)},
      ...(shot.caption
        ? {caption: {fr: shot.caption.fr.slice(0, 400), en: shot.caption.en.slice(0, 400)}}
        : {}),
    })),
    videos: (project.videos || []).slice(0, 10),
    schemaCategory: (project.schemaCategory || 'SoftwareApplication').trim().slice(0, 80),
    operatingSystem: (project.operatingSystem || 'Android').trim().slice(0, 80),
    orderIndex: typeof project.orderIndex === 'number' ? project.orderIndex : 10,
    ownerUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'projects', docId), docBody);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminProject(docId: string): Promise<void> {
  const path = `projects/${docId}`;
  try {
    await deleteDoc(doc(db, 'projects', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllPublicationsAdmin(ownerUid: string): Promise<AdminPublication[]> {
  const path = 'publications';
  try {
    const snap = await getDocs(
      query(collection(db, 'publications'), where('ownerUid', '==', ownerUid))
    );
    return snap.docs
      .map((d) => ({...(d.data() as AdminPublication), id: d.id}))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAdminPublication(
  pub: Publication & {id?: string},
  ownerUid: string
): Promise<string> {
  const slug = sanitizeSlug(pub.slug || pub.title.fr);
  const docId = sanitizeSlug(pub.id || slug);
  const path = `publications/${docId}`;

  const docBody: Record<string, unknown> = {
    slug,
    status: pub.status || 'draft',
    category: pub.category,
    categoryLabel: {
      fr: pub.categoryLabel.fr.trim().slice(0, 120),
      en: pub.categoryLabel.en.trim().slice(0, 120),
    },
    title: {
      fr: pub.title.fr.trim().slice(0, 220),
      en: pub.title.en.trim().slice(0, 220),
    },
    summary: {
      fr: pub.summary.fr.trim().slice(0, 600),
      en: pub.summary.en.trim().slice(0, 600),
    },
    publishedAt: pub.publishedAt.trim().slice(0, 32),
    readingTimeMinutes: Math.max(1, Math.min(120, Math.round(pub.readingTimeMinutes || 3))),
    sections: (pub.sections || []).slice(0, 25),
    ownerUid,
    updatedAt: serverTimestamp(),
  };

  if (pub.coverImage && pub.coverImage.src.trim().length > 0) {
    docBody.coverImage = {
      src: pub.coverImage.src.slice(0, 480000),
      alt: {
        fr: pub.coverImage.alt.fr.slice(0, 300),
        en: pub.coverImage.alt.en.slice(0, 300),
      },
      ...(pub.coverImage.caption
        ? {
            caption: {
              fr: pub.coverImage.caption.fr.slice(0, 400),
              en: pub.coverImage.caption.en.slice(0, 400),
            },
          }
        : {}),
    };
  }
  if (pub.relatedProjectSlug && pub.relatedProjectSlug.trim().length > 0) {
    docBody.relatedProjectSlug = pub.relatedProjectSlug.trim().slice(0, 100);
  }

  try {
    await setDoc(doc(db, 'publications', docId), docBody);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminPublication(docId: string): Promise<void> {
  const path = `publications/${docId}`;
  try {
    await deleteDoc(doc(db, 'publications', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMediaAssetsAdmin(ownerUid: string): Promise<ManagedMediaAsset[]> {
  const path = 'media_assets';
  try {
    const snap = await getDocs(
      query(collection(db, 'media_assets'), where('ownerUid', '==', ownerUid))
    );
    return snap.docs.map((d) => ({...(d.data() as Omit<ManagedMediaAsset, 'id'>), id: d.id}));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMediaAssetAdmin(
  input: {
    title: string;
    alt: string;
    usage: 'portrait' | 'project' | 'publication' | 'gallery';
    src: string;
    sizeBytes?: number;
  },
  ownerUid: string
): Promise<string> {
  const cleanId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `media_assets/${cleanId}`;
  try {
    await setDoc(doc(db, 'media_assets', cleanId), {
      title: input.title.trim().slice(0, 140),
      alt: input.alt.trim().slice(0, 240),
      usage: input.usage,
      src: input.src.trim().slice(0, 480000),
      sizeBytes: typeof input.sizeBytes === 'number' ? Math.min(360000, Math.round(input.sizeBytes)) : 0,
      ownerUid,
      createdAt: serverTimestamp(),
    });
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMediaAssetAdmin(assetId: string): Promise<void> {
  const path = `media_assets/${assetId}`;
  try {
    await deleteDoc(doc(db, 'media_assets', assetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessageRecord[]> {
  const path = 'contact_messages';
  try {
    const snap = await getDocs(
      query(collection(db, 'contact_messages'), where('recipientEmail', '==', AUTHORIZED_OWNER_EMAIL))
    );
    return snap.docs
      .map((d) => ({...(d.data() as Omit<ContactMessageRecord, 'id'>), id: d.id}))
      .sort((a, b) => {
        const aSec = (a.submittedAt as {seconds?: number} | undefined)?.seconds ?? 0;
        const bSec = (b.submittedAt as {seconds?: number} | undefined)?.seconds ?? 0;
        return bSec - aSec;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatusAdmin(
  messageId: string,
  status: ContactMessageStatus
): Promise<void> {
  const path = `contact_messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', messageId), {status});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageAdmin(messageId: string): Promise<void> {
  const path = `contact_messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAnalyticsDailyAdmin(): Promise<DailyAnalyticsRecord[]> {
  const path = 'analytics_daily';
  try {
    const snap = await getDocs(
      query(collection(db, 'analytics_daily'), where('ownerEmail', '==', AUTHORIZED_OWNER_EMAIL))
    );
    return snap.docs
      .map((d) => d.data() as DailyAnalyticsRecord)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBackupsAdmin(ownerUid: string): Promise<BackupSnapshotRecord[]> {
  const path = 'backups';
  try {
    const snap = await getDocs(
      query(collection(db, 'backups'), where('ownerUid', '==', ownerUid))
    );
    return snap.docs
      .map((d) => ({...(d.data() as Omit<BackupSnapshotRecord, 'id'>), id: d.id}))
      .sort((a, b) => {
        const aSec = (a.createdAt as {seconds?: number} | undefined)?.seconds ?? 0;
        const bSec = (b.createdAt as {seconds?: number} | undefined)?.seconds ?? 0;
        return bSec - aSec;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBackupSnapshotAdmin(
  label: string,
  payload: SiteBackupPayload,
  ownerUid: string
): Promise<string> {
  const cleanId = `backup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `backups/${cleanId}`;
  try {
    await setDoc(doc(db, 'backups', cleanId), {
      label: label.trim().slice(0, 140),
      ownerUid,
      payload,
      createdAt: serverTimestamp(),
    });
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBackupSnapshotAdmin(backupId: string): Promise<void> {
  const path = `backups/${backupId}`;
  try {
    await deleteDoc(doc(db, 'backups', backupId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreBackupPayloadAdmin(
  payload: SiteBackupPayload,
  ownerUid: string
): Promise<void> {
  await saveProfileConfig(payload.profile);
  await saveBiographyConfig(payload.biography.lead, payload.biography.chapters);
  await saveSocialLinksConfig(payload.socials);

  for (let i = 0; i < payload.projects.length; i += 1) {
    const p = payload.projects[i];
    await saveAdminProject(
      {...p, id: p.slug, publishStatus: p.publishStatus || 'published', orderIndex: p.orderIndex ?? i + 1},
      ownerUid
    );
  }
  for (const pub of payload.publications) {
    await saveAdminPublication({...pub, id: pub.slug}, ownerUid);
  }
}

/**
 * Free Spark-tier zero-Storage-billing helper:
 * Compresses any phone/desktop photo client-side via Canvas to <= 340 KB
 * so it fits safely inside Firestore documents (< 480,000 chars base64).
 */
export async function compressImageToDataUrl(
  file: File,
  maxBytes = 340_000
): Promise<{dataUrl: string; sizeBytes: number}> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Impossible de décoder cette image.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.readAsDataURL(file);
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D indisponible sur ce navigateur.');
  }

  let scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  let quality = 0.85;
  let dataUrl = '';

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const w = Math.max(200, Math.round(image.width * scale));
    const h = Math.max(200, Math.round(image.height * scale));
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(image, 0, 0, w, h);

    dataUrl = canvas.toDataURL('image/jpeg', quality);
    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    if (approxBytes <= maxBytes && dataUrl.length <= 475_000) {
      return {dataUrl, sizeBytes: approxBytes};
    }

    if (quality > 0.52) {
      quality -= 0.12;
    } else {
      scale *= 0.8;
    }
  }

  throw new Error(
    'Image trop volumineuse après compression (> 340 Ko). Essayez une image plus légère.'
  );
}
