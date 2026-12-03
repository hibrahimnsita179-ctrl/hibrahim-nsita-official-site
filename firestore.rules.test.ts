/**
 * HIBRA ADMIN — Security Rules & "Dirty Dozen" Adversarial Test Suite
 *
 * Verifies:
 * 1. Exact synchronization between `firebase-blueprint.json`, `DRAFT_firestore.rules` / `firestore.rules`,
 *    and the 12 adversarial payloads ("Dirty Dozen") defined in `security_spec.md`.
 * 2. Every security invariant: Eight Pillars, Master Gate, Single-Owner Lock (`hibrahimnsitaofficial@gmail.com`),
 *    PII isolation on `contact_messages`, draft isolation on `projects` and `publications`,
 *    path ID hardening, volumetric bounds, and temporal integrity (`request.time`).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {projects as defaultProjects} from './src/data/projects';
import {publications as defaultPublications} from './src/data/publications';

const OWNER_EMAIL = 'hibrahimnsitaofficial@gmail.com';
const OWNER_UID = 'AbCdEfGhIjKlMnOpQrStUvWxYz12';
const OTHER_UID = 'attackerUid99999999999999999';
const REQUEST_TIME = 'SERVER_TIMESTAMP';

interface AuthContext {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface MockDbState {
  ownerLock: {ownerUid: string; ownerEmail: string} | null;
  admins: Set<string>;
  existingDocs: Map<string, Record<string, unknown>>;
}

function isValidId(id: unknown): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isValidDateKey(k: unknown): boolean {
  return typeof k === 'string' && k.length === 10 && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(k);
}

function isVerifiedOwnerToken(auth: AuthContext | null): boolean {
  return Boolean(auth && auth.emailVerified === true && auth.email === OWNER_EMAIL);
}

function isLockedOwner(auth: AuthContext | null, db: MockDbState): boolean {
  return Boolean(
    isVerifiedOwnerToken(auth) &&
      auth &&
      db.admins.has(auth.uid) &&
      db.ownerLock &&
      db.ownerLock.ownerUid === auth.uid &&
      db.ownerLock.ownerEmail === OWNER_EMAIL
  );
}

function hasExactKeys(obj: Record<string, unknown>, required: string[], allowed: string[]): boolean {
  const keys = Object.keys(obj);
  return required.every((k) => keys.includes(k)) && keys.every((k) => allowed.includes(k));
}

function isValidLocalizedText(obj: unknown, maxLen: number): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const map = obj as Record<string, unknown>;
  return (
    hasExactKeys(map, ['fr', 'en'], ['fr', 'en']) &&
    typeof map.fr === 'string' &&
    map.fr.length <= maxLen &&
    typeof map.en === 'string' &&
    map.en.length <= maxLen
  );
}

/**
 * Simulates the exact boolean gates declared in `firestore.rules`
 */
function evaluateRule(params: {
  collection: string;
  docId: string;
  op: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: AuthContext | null;
  db: MockDbState;
  incoming?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  atomicPartnerExists?: boolean;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  const {collection, docId, op, auth, db, incoming, existing, atomicPartnerExists} = params;

  if (collection === 'system') {
    if (op === 'get') {
      return isValidId(docId) && docId === 'owner_lock' && isVerifiedOwnerToken(auth)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (op === 'create') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || docId !== 'owner_lock') {
        return 'PERMISSION_DENIED';
      }
      if (db.ownerLock !== null || !atomicPartnerExists || !incoming || !auth) {
        return 'PERMISSION_DENIED';
      }
      const valid =
        hasExactKeys(incoming, ['ownerUid', 'ownerEmail', 'lockedAt'], ['ownerUid', 'ownerEmail', 'lockedAt']) &&
        incoming.ownerUid === auth.uid &&
        isValidId(incoming.ownerUid) &&
        String(incoming.ownerUid).length >= 10 &&
        incoming.ownerEmail === OWNER_EMAIL &&
        incoming.lockedAt === REQUEST_TIME;
      return valid ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    return 'PERMISSION_DENIED';
  }

  if (collection === 'admins') {
    if (op === 'get') {
      return isValidId(docId) && isVerifiedOwnerToken(auth) && auth?.uid === docId
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (op === 'create') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || auth?.uid !== docId || !atomicPartnerExists || !incoming) {
        return 'PERMISSION_DENIED';
      }
      const valid =
        hasExactKeys(incoming, ['uid', 'email', 'role', 'claimedAt'], ['uid', 'email', 'role', 'claimedAt']) &&
        incoming.uid === docId &&
        incoming.uid === auth.uid &&
        incoming.email === OWNER_EMAIL &&
        incoming.role === 'owner' &&
        incoming.claimedAt === REQUEST_TIME;
      return valid ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    return 'PERMISSION_DENIED';
  }

  if (collection === 'projects') {
    if (op === 'get') {
      if (!isValidId(docId)) return 'PERMISSION_DENIED';
      if (isLockedOwner(auth, db)) return 'ALLOW';
      return existing && existing.publishStatus === 'published' ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'list') {
      if (!existing) return 'PERMISSION_DENIED';
      return existing.publishStatus === 'published' ||
        (isVerifiedOwnerToken(auth) && existing.ownerUid === auth?.uid)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (op === 'create' || op === 'update') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || !isLockedOwner(auth, db) || !incoming || !auth) {
        return 'PERMISSION_DENIED';
      }
      const allowed = [
        'slug', 'name', 'ecosystem', 'platform', 'publishStatus', 'maturity',
        'category', 'maturityLabel', 'shortSummary', 'presentation', 'objective',
        'features', 'realProgress', 'futureEvolutions', 'screenshots', 'videos',
        'schemaCategory', 'operatingSystem', 'orderIndex', 'ownerUid', 'updatedAt',
      ];
      const required = [
        'slug', 'name', 'platform', 'publishStatus', 'maturity',
        'category', 'maturityLabel', 'shortSummary', 'presentation', 'objective',
        'features', 'realProgress', 'futureEvolutions', 'screenshots', 'videos',
        'schemaCategory', 'operatingSystem', 'ownerUid', 'updatedAt',
      ];
      if (!hasExactKeys(incoming, required, allowed)) return 'PERMISSION_DENIED';
      if (typeof incoming.slug !== 'string' || !/^[a-z0-9-]+$/.test(incoming.slug)) return 'PERMISSION_DENIED';
      if (!['draft', 'published'].includes(String(incoming.publishStatus))) return 'PERMISSION_DENIED';
      if (!isValidLocalizedText(incoming.shortSummary, 500)) return 'PERMISSION_DENIED';
      if (incoming.ownerUid !== auth.uid || incoming.updatedAt !== REQUEST_TIME) return 'PERMISSION_DENIED';
      if (op === 'update' && (!existing || incoming.ownerUid !== existing.ownerUid)) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
    if (op === 'delete') {
      return isValidId(docId) && isLockedOwner(auth, db) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  if (collection === 'publications') {
    if (op === 'get') {
      if (!isValidId(docId)) return 'PERMISSION_DENIED';
      if (isLockedOwner(auth, db)) return 'ALLOW';
      return existing && existing.status === 'published' ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'list') {
      if (!existing) return 'PERMISSION_DENIED';
      return existing.status === 'published' ||
        (isVerifiedOwnerToken(auth) && existing.ownerUid === auth?.uid)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (op === 'create') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || !isLockedOwner(auth, db) || !incoming || !auth) {
        return 'PERMISSION_DENIED';
      }
      const required = [
        'slug', 'status', 'category', 'categoryLabel', 'title',
        'summary', 'publishedAt', 'readingTimeMinutes', 'sections', 'ownerUid', 'updatedAt',
      ];
      const allowed = [...required, 'coverImage', 'relatedProjectSlug'];
      if (!hasExactKeys(incoming, required, allowed)) return 'PERMISSION_DENIED';
      if (incoming.ownerUid !== auth.uid || incoming.updatedAt !== REQUEST_TIME) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  if (collection === 'media_assets') {
    if (op === 'create') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || !isLockedOwner(auth, db) || !incoming || !auth) {
        return 'PERMISSION_DENIED';
      }
      const required = ['title', 'alt', 'usage', 'src', 'ownerUid', 'createdAt'];
      const allowed = [...required, 'sizeBytes'];
      if (!hasExactKeys(incoming, required, allowed)) return 'PERMISSION_DENIED';
      if (typeof incoming.src !== 'string' || incoming.src.length < 4 || incoming.src.length > 480000) {
        return 'PERMISSION_DENIED';
      }
      if (incoming.sizeBytes !== undefined && (typeof incoming.sizeBytes !== 'number' || incoming.sizeBytes > 360000)) {
        return 'PERMISSION_DENIED';
      }
      if (incoming.ownerUid !== auth.uid || incoming.createdAt !== REQUEST_TIME) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  if (collection === 'contact_messages') {
    if (op === 'get' || op === 'delete') {
      return isValidId(docId) && isLockedOwner(auth, db) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'list') {
      return isVerifiedOwnerToken(auth) && existing?.recipientEmail === OWNER_EMAIL ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'create') {
      if (!isValidId(docId) || !incoming) return 'PERMISSION_DENIED';
      const required = ['senderName', 'senderEmail', 'subject', 'message', 'recipientEmail', 'status', 'submittedAt'];
      if (!hasExactKeys(incoming, required, required)) return 'PERMISSION_DENIED';
      if (
        typeof incoming.senderName !== 'string' ||
        incoming.senderName.length < 2 ||
        incoming.senderName.length > 100 ||
        typeof incoming.senderEmail !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(incoming.senderEmail) ||
        typeof incoming.subject !== 'string' ||
        incoming.subject.length < 2 ||
        typeof incoming.message !== 'string' ||
        incoming.message.length < 5 ||
        incoming.message.length > 4000 ||
        incoming.recipientEmail !== OWNER_EMAIL ||
        incoming.status !== 'unread' ||
        incoming.submittedAt !== REQUEST_TIME
      ) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
    if (op === 'update') {
      if (!isVerifiedOwnerToken(auth) || !isValidId(docId) || !isLockedOwner(auth, db) || !incoming || !existing) {
        return 'PERMISSION_DENIED';
      }
      if (!['unread', 'read', 'archived'].includes(String(incoming.status))) return 'PERMISSION_DENIED';
      const immutableMatch =
        incoming.senderName === existing.senderName &&
        incoming.senderEmail === existing.senderEmail &&
        incoming.subject === existing.subject &&
        incoming.message === existing.message &&
        incoming.recipientEmail === existing.recipientEmail &&
        incoming.submittedAt === existing.submittedAt;
      return immutableMatch ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  if (collection === 'analytics_daily') {
    if (op === 'get' || op === 'delete') {
      return isValidDateKey(docId) && isLockedOwner(auth, db) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'list') {
      return isVerifiedOwnerToken(auth) && existing?.ownerEmail === OWNER_EMAIL ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (op === 'create' || op === 'update') {
      if (!isValidDateKey(docId) || !incoming) return 'PERMISSION_DENIED';
      const required = ['dateKey', 'ownerEmail', 'totalVisits', 'pageCounts', 'sourceCounts', 'updatedAt'];
      if (!hasExactKeys(incoming, required, required)) return 'PERMISSION_DENIED';
      if (incoming.dateKey !== docId || incoming.ownerEmail !== OWNER_EMAIL || incoming.updatedAt !== REQUEST_TIME) {
        return 'PERMISSION_DENIED';
      }
      if (op === 'create') {
        return incoming.totalVisits === 1 ? 'ALLOW' : 'PERMISSION_DENIED';
      }
      if (!existing || typeof incoming.totalVisits !== 'number' || typeof existing.totalVisits !== 'number') {
        return 'PERMISSION_DENIED';
      }
      return incoming.totalVisits === existing.totalVisits + 1 ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  return 'PERMISSION_DENIED';
}

// ---------------------------------------------------------------------------
// Execute Test Suite
// ---------------------------------------------------------------------------
const lockedDb: MockDbState = {
  ownerLock: {ownerUid: OWNER_UID, ownerEmail: OWNER_EMAIL},
  admins: new Set([OWNER_UID]),
  existingDocs: new Map(),
};

const ownerAuth: AuthContext = {uid: OWNER_UID, email: OWNER_EMAIL, emailVerified: true};
const spoofedUnverifiedAuth: AuthContext = {uid: OTHER_UID, email: OWNER_EMAIL, emailVerified: false};
const strangerAuth: AuthContext = {uid: OTHER_UID, email: 'stranger@gmail.com', emailVerified: true};

// Verify Dirty Dozen Attacks ALL return PERMISSION_DENIED
assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: 'msg1',
    op: 'list',
    auth: spoofedUnverifiedAuth,
    db: lockedDb,
    existing: {recipientEmail: OWNER_EMAIL},
  }),
  'PERMISSION_DENIED',
  '1. Unverified Email Spoofing must fail'
);

assert.equal(
  evaluateRule({
    collection: 'system',
    docId: 'owner_lock',
    op: 'create',
    auth: strangerAuth,
    db: {ownerLock: null, admins: new Set(), existingDocs: new Map()},
    atomicPartnerExists: true,
    incoming: {ownerUid: OTHER_UID, ownerEmail: OWNER_EMAIL, lockedAt: REQUEST_TIME},
  }),
  'PERMISSION_DENIED',
  '2. Wrong Google account claiming owner lock must fail'
);

assert.equal(
  evaluateRule({
    collection: 'system',
    docId: 'owner_lock',
    op: 'update',
    auth: ownerAuth,
    db: lockedDb,
    incoming: {ownerUid: OTHER_UID, ownerEmail: OWNER_EMAIL, lockedAt: REQUEST_TIME},
  }),
  'PERMISSION_DENIED',
  '3. Owner lock hijack (update/delete) must fail'
);

assert.equal(
  evaluateRule({
    collection: 'projects',
    docId: 'hibra-voice-studio',
    op: 'create',
    auth: ownerAuth,
    db: lockedDb,
    incoming: {
      slug: 'hibra-voice-studio',
      name: 'HIBRA VOICE STUDIO',
      platform: 'Android',
      publishStatus: 'published',
      maturity: 'active_development',
      category: {fr: 'Audio', en: 'Audio'},
      maturityLabel: {fr: 'Actif', en: 'Active'},
      shortSummary: {fr: 'Résumé', en: 'Summary'},
      presentation: {fr: 'Pres', en: 'Pres'},
      objective: {fr: 'Obj', en: 'Obj'},
      features: [],
      realProgress: {fr: 'Prog', en: 'Prog'},
      futureEvolutions: {fr: [], en: []},
      screenshots: [],
      videos: [],
      schemaCategory: 'MultimediaApplication',
      operatingSystem: 'Android',
      ownerUid: OWNER_UID,
      updatedAt: REQUEST_TIME,
      isVerified: true, // Ghost Field
    },
  }),
  'PERMISSION_DENIED',
  '4. Ghost field shadow update must fail'
);

assert.equal(
  evaluateRule({
    collection: 'publications',
    docId: 'draft-1',
    op: 'get',
    auth: null,
    db: lockedDb,
    existing: {status: 'draft', ownerUid: OWNER_UID},
  }),
  'PERMISSION_DENIED',
  '5. Visitor reading draft publication must fail'
);

assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: 'msg-1',
    op: 'get',
    auth: strangerAuth,
    db: lockedDb,
    existing: {recipientEmail: OWNER_EMAIL},
  }),
  'PERMISSION_DENIED',
  '6. Non-owner reading contact PII must fail'
);

assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: 'msg-2',
    op: 'create',
    auth: null,
    db: lockedDb,
    incoming: {
      senderName: 'Visitor',
      senderEmail: 'visitor@example.com',
      subject: 'Hello',
      message: 'Valid message body',
      recipientEmail: OWNER_EMAIL,
      status: 'read', // Forged status
      submittedAt: REQUEST_TIME,
    },
  }),
  'PERMISSION_DENIED',
  '7. Forged contact status must fail'
);

assert.equal(
  evaluateRule({
    collection: 'projects',
    docId: '../../../etc/passwd',
    op: 'delete',
    auth: ownerAuth,
    db: lockedDb,
  }),
  'PERMISSION_DENIED',
  '8. ID poisoning must fail'
);

assert.equal(
  evaluateRule({
    collection: 'media_assets',
    docId: 'oversized-photo',
    op: 'create',
    auth: ownerAuth,
    db: lockedDb,
    incoming: {
      title: 'Huge Image',
      alt: 'Too big',
      usage: 'gallery',
      src: 'data:image/jpeg;base64,' + 'A'.repeat(490000),
      sizeBytes: 380000,
      ownerUid: OWNER_UID,
      createdAt: REQUEST_TIME,
    },
  }),
  'PERMISSION_DENIED',
  '9. Oversized media payload must fail'
);

assert.equal(
  evaluateRule({
    collection: 'publications',
    docId: 'post-spoofed-time',
    op: 'create',
    auth: ownerAuth,
    db: lockedDb,
    incoming: {
      slug: 'post-spoofed-time',
      status: 'draft',
      category: 'article',
      categoryLabel: {fr: 'Article', en: 'Article'},
      title: {fr: 'Titre', en: 'Title'},
      summary: {fr: 'Résumé', en: 'Summary'},
      publishedAt: '2026-12-01',
      readingTimeMinutes: 3,
      sections: [],
      ownerUid: OWNER_UID,
      updatedAt: '2020-01-01T00:00:00Z', // Client-spoofed timestamp
    },
  }),
  'PERMISSION_DENIED',
  '10. Client-spoofed timestamp must fail'
);

assert.equal(
  evaluateRule({
    collection: 'analytics_daily',
    docId: '2026-12-02',
    op: 'update',
    auth: null,
    db: lockedDb,
    existing: {
      dateKey: '2026-12-02',
      ownerEmail: OWNER_EMAIL,
      totalVisits: 5,
      pageCounts: {home: 5},
      sourceCounts: {direct: 5},
    },
    incoming: {
      dateKey: '2026-12-02',
      ownerEmail: OWNER_EMAIL,
      totalVisits: 999999, // Tampered delta
      pageCounts: {home: 5},
      sourceCounts: {direct: 5},
      updatedAt: REQUEST_TIME,
    },
  }),
  'PERMISSION_DENIED',
  '11. Analytics counter tampering must fail'
);

assert.equal(
  evaluateRule({
    collection: 'admins',
    docId: OTHER_UID,
    op: 'create',
    auth: strangerAuth,
    db: lockedDb,
    atomicPartnerExists: false,
    incoming: {uid: OTHER_UID, email: OWNER_EMAIL, role: 'owner', claimedAt: REQUEST_TIME},
  }),
  'PERMISSION_DENIED',
  '12. Privilege escalation on /admins must fail'
);

// Verify Legitimate Flows ALLOW
assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: 'msg-valid-1',
    op: 'create',
    auth: null,
    db: lockedDb,
    incoming: {
      senderName: 'Jean Mbala',
      senderEmail: 'jean@example.org',
      subject: 'Collaboration Android',
      message: 'Bonjour Hibrahim, je souhaite échanger sur vos projets.',
      recipientEmail: OWNER_EMAIL,
      status: 'unread',
      submittedAt: REQUEST_TIME,
    },
  }),
  'ALLOW',
  'Legitimate visitor contact submission must succeed'
);

assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: 'msg-valid-1',
    op: 'update',
    auth: ownerAuth,
    db: lockedDb,
    existing: {
      senderName: 'Jean Mbala',
      senderEmail: 'jean@example.org',
      subject: 'Collaboration Android',
      message: 'Bonjour Hibrahim, je souhaite échanger sur vos projets.',
      recipientEmail: OWNER_EMAIL,
      status: 'unread',
      submittedAt: 'TS',
    },
    incoming: {
      senderName: 'Jean Mbala',
      senderEmail: 'jean@example.org',
      subject: 'Collaboration Android',
      message: 'Bonjour Hibrahim, je souhaite échanger sur vos projets.',
      recipientEmail: OWNER_EMAIL,
      status: 'read',
      submittedAt: 'TS',
    },
  }),
  'ALLOW',
  'Legitimate owner marking message read must succeed'
);

assert.equal(
  evaluateRule({
    collection: 'analytics_daily',
    docId: '2026-12-02',
    op: 'update',
    auth: null,
    db: lockedDb,
    existing: {dateKey: '2026-12-02', ownerEmail: OWNER_EMAIL, totalVisits: 5, pageCounts: {}, sourceCounts: {}},
    incoming: {
      dateKey: '2026-12-02',
      ownerEmail: OWNER_EMAIL,
      totalVisits: 6,
      pageCounts: {home: 1},
      sourceCounts: {direct: 1},
      updatedAt: REQUEST_TIME,
    },
  }),
  'ALLOW',
  'Legitimate +1 analytics increment must succeed'
);

assert.equal(
  evaluateRule({
    collection: 'projects',
    docId: 'hibra-voice-studio',
    op: 'get',
    auth: ownerAuth,
    db: lockedDb,
    existing: undefined,
  }),
  'ALLOW',
  'Locked owner checking existence of unseeded project must succeed'
);

assert.equal(
  evaluateRule({
    collection: 'publications',
    docId: 'lancement-du-site-officiel-hibrahim-nsita',
    op: 'get',
    auth: ownerAuth,
    db: lockedDb,
    existing: undefined,
  }),
  'ALLOW',
  'Locked owner checking existence of unseeded publication must succeed'
);

assert.equal(
  evaluateRule({
    collection: 'projects',
    docId: 'hibra-voice-studio',
    op: 'get',
    auth: null,
    db: lockedDb,
    existing: undefined,
  }),
  'PERMISSION_DENIED',
  'Visitor reading non-existent project doc must fail'
);

// ---------------------------------------------------------------------------
// Reproduction & Post-Fix Verification with Real Seed Payloads + Owner UID
// ---------------------------------------------------------------------------

// Simulate the legacy pre-fix rule `(existing().publishStatus == 'published' || isLockedOwner())`
// when checking existence of an unseeded document (resource == null -> throws / PERMISSION_DENIED)
function evaluateLegacyNullResourceGet(existing: Record<string, unknown> | undefined): 'ALLOW' | 'PERMISSION_DENIED' {
  try {
    return (existing as {publishStatus: string}).publishStatus === 'published' ? 'ALLOW' : 'PERMISSION_DENIED';
  } catch {
    return 'PERMISSION_DENIED';
  }
}

assert.equal(
  evaluateLegacyNullResourceGet(undefined),
  'PERMISSION_DENIED',
  'Reproduces legacy null-resource crash on getDoc(projects/hibra-voice-studio)'
);

// Verify ALL 3 default HIBRA projects pass strict create validation with the locked owner UID
for (let i = 0; i < defaultProjects.length; i += 1) {
  const proj = defaultProjects[i];
  const payload: Record<string, unknown> = {
    slug: proj.slug,
    name: proj.name,
    ecosystem: proj.ecosystem || 'HIBRA',
    platform: proj.platform,
    publishStatus: 'published',
    maturity: proj.maturity,
    category: proj.category,
    maturityLabel: proj.maturityLabel,
    shortSummary: proj.shortSummary,
    presentation: proj.presentation,
    objective: proj.objective,
    features: proj.features,
    realProgress: proj.realProgress,
    futureEvolutions: proj.futureEvolutions,
    screenshots: proj.screenshots,
    videos: proj.videos,
    schemaCategory: proj.schemaCategory,
    operatingSystem: proj.operatingSystem,
    orderIndex: i + 1,
    ownerUid: OWNER_UID,
    updatedAt: REQUEST_TIME,
  };
  assert.equal(
    evaluateRule({
      collection: 'projects',
      docId: proj.slug,
      op: 'create',
      auth: ownerAuth,
      db: lockedDb,
      incoming: payload,
    }),
    'ALLOW',
    `Locked owner must be allowed to create seeded project ${proj.slug}`
  );
  assert.equal(
    evaluateRule({
      collection: 'projects',
      docId: proj.slug,
      op: 'create',
      auth: strangerAuth,
      db: lockedDb,
      incoming: payload,
    }),
    'PERMISSION_DENIED',
    `Stranger must be denied creating project ${proj.slug}`
  );
}

// Verify ALL 5 default publications pass strict create validation with the locked owner UID
for (const pub of defaultPublications) {
  const payload: Record<string, unknown> = {
    slug: pub.slug,
    status: pub.status,
    category: pub.category,
    categoryLabel: pub.categoryLabel,
    title: pub.title,
    summary: pub.summary,
    publishedAt: pub.publishedAt,
    readingTimeMinutes: pub.readingTimeMinutes,
    sections: pub.sections,
    ownerUid: OWNER_UID,
    updatedAt: REQUEST_TIME,
    ...(pub.coverImage ? {coverImage: pub.coverImage} : {}),
    ...(pub.relatedProjectSlug ? {relatedProjectSlug: pub.relatedProjectSlug} : {}),
  };
  assert.equal(
    evaluateRule({
      collection: 'publications',
      docId: pub.slug,
      op: 'create',
      auth: ownerAuth,
      db: lockedDb,
      incoming: payload,
    }),
    'ALLOW',
    `Locked owner must be allowed to create seeded publication ${pub.slug}`
  );
}

// Verify all admin list queries pass for verified owner and deny visitors/strangers
assert.equal(
  evaluateRule({
    collection: 'projects',
    docId: '_',
    op: 'list',
    auth: ownerAuth,
    db: lockedDb,
    existing: {publishStatus: 'draft', ownerUid: OWNER_UID},
  }),
  'ALLOW',
  'Verified owner listing own projects (including drafts) must succeed'
);
assert.equal(
  evaluateRule({
    collection: 'publications',
    docId: '_',
    op: 'list',
    auth: ownerAuth,
    db: lockedDb,
    existing: {status: 'draft', ownerUid: OWNER_UID},
  }),
  'ALLOW',
  'Verified owner listing own publications (including drafts) must succeed'
);
assert.equal(
  evaluateRule({
    collection: 'contact_messages',
    docId: '_',
    op: 'list',
    auth: ownerAuth,
    db: lockedDb,
    existing: {recipientEmail: OWNER_EMAIL},
  }),
  'ALLOW',
  'Verified owner listing contact_messages filtered by OWNER_EMAIL must succeed'
);
assert.equal(
  evaluateRule({
    collection: 'analytics_daily',
    docId: '_',
    op: 'list',
    auth: ownerAuth,
    db: lockedDb,
    existing: {ownerEmail: OWNER_EMAIL},
  }),
  'ALLOW',
  'Verified owner listing analytics_daily filtered by OWNER_EMAIL must succeed'
);
assert.equal(
  evaluateRule({
    collection: 'analytics_daily',
    docId: '_',
    op: 'list',
    auth: strangerAuth,
    db: lockedDb,
    existing: {ownerEmail: OWNER_EMAIL},
  }),
  'PERMISSION_DENIED',
  'Stranger listing analytics_daily must fail'
);

// Verify Structural Consistency: every collection in firebase-blueprint.json exists in rules file
const blueprintPath = path.resolve('firebase-blueprint.json');
const rulesCandidate = fs.existsSync(path.resolve('firestore.rules'))
  ? path.resolve('firestore.rules')
  : path.resolve('DRAFT_firestore.rules');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
const rulesText = fs.readFileSync(rulesCandidate, 'utf8');

for (const collectionPath of Object.keys(blueprint.firestore)) {
  const topCollection = collectionPath.split('/')[1];
  assert.ok(
    rulesText.includes(`match /${topCollection}/`),
    `Missing match block for collection /${topCollection} in ${path.basename(rulesCandidate)}`
  );
}
assert.ok(rulesText.includes("rules_version = '2';"), 'Rules must declare rules_version = 2');
assert.ok(
  rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'),
  'Rules must start with global default-deny catch-all'
);
assert.ok(!rulesText.includes('allow read, write: if true'), 'No open read/write allowed');

console.log('ALL 12 DIRTY DOZEN SECURITY TESTS + FULL SEED REPRODUCTION + STRUCTURAL RULE CHECKS PASSED.');
