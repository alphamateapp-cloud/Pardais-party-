import { randomUUID } from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import type { R2Creds } from './giftCatalog.ts';

export type EntryEffectCategory = 'SVIP' | 'VIP' | 'Store';
export type EntryBannerStyle = 'svip_royal' | 'vip_gold' | 'standard';
export type EntryAnimationType = 'webm' | 'svga' | 'png';

export interface EntryEffectItem {
  id: string;
  name: string;
  category: EntryEffectCategory;
  bannerStyle: EntryBannerStyle;
  minVipLevel: number;
  isSvipOnly: boolean;
  minLevel: number;
  coins: number;
  imageUrl: string;
  animationUrl: string;
  animationType: EntryAnimationType;
  opacity: number;
  volume: number;
  durationSec: number;
  displayOrder: number;
  active: boolean;
}

export interface ResolvedUserEntryEffect {
  id: string;
  name: string;
  category: EntryEffectCategory;
  bannerStyle: EntryBannerStyle;
  imageUrl: string;
  animationUrl: string;
  animationType: EntryAnimationType;
  opacity: number;
  volume: number;
  durationSec: number;
}

export const OFFICIAL_VIP_TIER_NAMES: Record<number, string> = {
  1: 'Golden Sovereign',
  2: 'Crimson Emperor',
  3: 'Ice Monarch',
  4: 'Emerald Guardian',
  5: 'Amethyst Phoenix',
  6: 'Silver Valkyrie',
  7: 'Rose Empress',
  8: 'Cosmic Orbit',
  9: 'Azure Dragon',
  10: 'Royal Inferno',
  11: 'Pearl Duchess',
  12: 'Celestial Wings',
  13: 'Solar Flame',
  14: 'Lunar Eclipse',
  15: 'Crystal Legend',
  16: 'Mythic Crown',
};

export const OFFICIAL_VIP_1_TO_8_EFFECTS: Array<EntryEffectItem> = [
  {
    id: 'entry-vip-1',
    name: 'VIP 1 · Stealth Night Superbike',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 1,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14848_a908311b.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 1,
    active: true,
  },
  {
    id: 'entry-vip-2',
    name: 'VIP 2 · Neon Cyber Superbike',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 2,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14853_2dca1204.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 2,
    active: true,
  },
  {
    id: 'entry-vip-3',
    name: 'VIP 3 · Royal White Falcon',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 3,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14821_501cae4e.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 3,
    active: true,
  },
  {
    id: 'entry-vip-4',
    name: 'VIP 4 · Celestial Winged Pegasus',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 4,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14845_c44ea927.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 4,
    active: true,
  },
  {
    id: 'entry-vip-5',
    name: 'VIP 5 · Royal Gold Luxury SUV',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 5,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14865_77524c65.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 5,
    active: true,
  },
  {
    id: 'entry-vip-6',
    name: 'VIP 6 · Royal Gold Helicopter',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 6,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14874_9b3cfaae.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 6,
    active: true,
  },
  {
    id: 'entry-vip-7',
    name: 'VIP 7 · Golden Sunset Private Jet',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 7,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14868_d82e7b6a.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 7,
    active: true,
  },
  {
    id: 'entry-vip-8',
    name: 'VIP 8 · Emperor Dark Gold Armor',
    category: 'VIP',
    bannerStyle: 'vip_gold',
    minVipLevel: 8,
    isSvipOnly: false,
    minLevel: 0,
    coins: 0,
    imageUrl: '',
    animationUrl: '/assets/aistudio/14871_3a3ead92.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    displayOrder: 8,
    active: true,
  },
];

export const DEFAULT_ENTRY_EFFECT_CATALOG: Array<EntryEffectItem> = [
  ...OFFICIAL_VIP_1_TO_8_EFFECTS,
  {
    id: 'entry-svip-royal-wings',
    name: 'SVIP Royal Winged Arrival',
    category: 'SVIP',
    bannerStyle: 'svip_royal',
    minVipLevel: 1,
    isSvipOnly: true,
    minLevel: 0,
    coins: 0,
    imageUrl: '/resources/gifts/legacy_10.png',
    animationUrl: '/resources/gifts/legacy_10.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.82,
    durationSec: 6.5,
    displayOrder: 20,
    active: true,
  },
  {
    id: 'entry-royal-horse',
    name: 'Royal White Horse Ride',
    category: 'Store',
    bannerStyle: 'standard',
    minVipLevel: 0,
    isSvipOnly: false,
    minLevel: 0,
    coins: 15000,
    imageUrl: '/resources/gifts/horse.png',
    animationUrl: '/resources/gifts/horse.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.75,
    durationSec: 5.5,
    displayOrder: 25,
    active: true,
  },
];

export function clampEntryOpacity(val: unknown, fallback = 0.78): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(1, Math.max(0.1, n)) * 100) / 100;
}

export function clampEntryVolume(val: unknown, fallback = 0.85): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
}

export function detectEntryAnimationType(
  url?: string,
  explicit?: string,
  fileName?: string,
): EntryAnimationType {
  const exp = String(explicit || '').trim().toLowerCase();
  if (exp === 'svga' || exp === 'webm' || exp === 'png') return exp;
  const combined = `${String(fileName || '')} ${String(url || '')}`.toLowerCase();
  if (combined.includes('.svga') || combined.includes('svga')) return 'svga';
  if (
    combined.includes('.png') ||
    combined.includes('.webp') ||
    combined.includes('.jpg') ||
    combined.includes('.jpeg')
  ) {
    return 'png';
  }
  return 'webm';
}

export function normalizeEntryEffectDoc(
  id: string,
  raw: Record<string, any> | undefined,
): EntryEffectItem {
  const d = raw || {};
  const rawCat = String(d.category || 'VIP').trim();
  const category: EntryEffectCategory =
    rawCat === 'SVIP' || rawCat === 'VIP' || rawCat === 'Store'
      ? rawCat
      : rawCat.toLowerCase() === 'svip'
        ? 'SVIP'
        : rawCat.toLowerCase() === 'store'
          ? 'Store'
          : 'VIP';

  const rawStyle = String(d.bannerStyle || '').trim().toLowerCase();
  const bannerStyle: EntryBannerStyle =
    rawStyle === 'svip_royal' || rawStyle === 'vip_gold' || rawStyle === 'standard'
      ? rawStyle
      : category === 'SVIP'
        ? 'svip_royal'
        : category === 'VIP'
          ? 'vip_gold'
          : 'standard';

  const imageUrl = String(d.imageUrl || d.thumbnailUrl || '').trim();
  const animationUrl = String(d.animationUrl || '').trim();
  const animationType = detectEntryAnimationType(animationUrl, d.animationType);
  const rawDuration = Number(d.durationSec ?? 8.5);

  return {
    id,
    name: String(d.name || 'Entry Effect').trim().slice(0, 64),
    category,
    bannerStyle,
    minVipLevel: Math.max(0, Math.min(16, Math.floor(Number(d.minVipLevel ?? (category === 'Store' ? 0 : 1))))),
    isSvipOnly: Boolean(d.isSvipOnly ?? category === 'SVIP'),
    minLevel: Math.max(0, Math.min(100, Math.floor(Number(d.minLevel ?? 0)))),
    coins: Math.max(0, Math.floor(Number(d.coins ?? 0))),
    imageUrl,
    animationUrl,
    animationType,
    opacity: clampEntryOpacity(d.opacity, 0.78),
    volume: clampEntryVolume(d.volume, 0.8),
    durationSec: Number.isFinite(rawDuration) && rawDuration >= 2 ? Math.min(20, Math.round(rawDuration * 10) / 10) : 8.5,
    displayOrder: Math.max(1, Math.floor(Number(d.displayOrder || 50))),
    active: d.active !== false,
  };
}

export async function ensureDefaultEntryEffectsSeeded(db: any): Promise<void> {
  const metaRef = db.collection('ppAppConfig').doc('entryEffectCatalogMeta');
  const metaSnap = await metaRef.get();
  const meta = metaSnap.exists ? metaSnap.data() || {} : {};
  const collection = db.collection('ppEntryEffects');
  const now = new Date();

  if (meta.seeded === true && Number(meta.vip1To8PackVersion || 0) >= 2) {
    return;
  }

  if (meta.seeded !== true) {
    const anyExisting = await collection.limit(1).get();
    const batch = db.batch();
    if (anyExisting.empty) {
      for (const item of DEFAULT_ENTRY_EFFECT_CATALOG) {
        batch.set(collection.doc(item.id), {
          ...item,
          createdAt: now,
          updatedAt: now,
        });
      }
      batch.set(metaRef, { seeded: true, seededAt: now, version: 2, vip1To8PackVersion: 2 }, { merge: true });
      await batch.commit();
      return;
    }
  }

  // Non-destructive v2 seed: add missing official VIP 1–8 effects without touching custom admin entries
  const existingSnaps = await db.getAll(
    ...OFFICIAL_VIP_1_TO_8_EFFECTS.map((item) => collection.doc(item.id)),
  );
  const existingIds = new Set<string>();
  existingSnaps.forEach((s: any) => {
    if (s.exists) existingIds.add(s.id);
  });

  const batch = db.batch();
  for (const item of OFFICIAL_VIP_1_TO_8_EFFECTS) {
    if (!existingIds.has(item.id)) {
      batch.set(collection.doc(item.id), {
        ...item,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
  batch.set(
    metaRef,
    {
      seeded: true,
      version: 2,
      vip1To8PackVersion: 2,
      vip1To8SeededAt: now,
    },
    { merge: true },
  );
  await batch.commit();
}

export function extractUserVipIdentity(userData: Record<string, any> | undefined): {
  vipNumber: number;
  vipName: string;
  isSvip: boolean;
  vipLabel: string;
} {
  const u = userData || {};
  const rawVipNum = Math.max(0, Math.min(16, Math.floor(Number(u.vipLevel || 0))));
  const rawLabel = String(u.vipLabel || '').trim();
  const rawCustomName = String(u.vipName || u.vipTitle || '').trim();
  const upperLabel = rawLabel.toUpperCase();

  let vipNumber = rawVipNum;
  if (vipNumber === 0 && rawLabel && upperLabel !== 'MEMBER') {
    const numMatch = upperLabel.match(/(?:SUPER\s*VIP|SVIP|VIP)[\s._#-]*(\d{1,2})/i);
    if (numMatch) {
      vipNumber = Math.max(1, Math.min(16, Number(numMatch[1])));
    } else if (/^\d{1,2}$/.test(upperLabel)) {
      vipNumber = Math.max(1, Math.min(16, Number(upperLabel)));
    } else if (/SUPER\s*VIP|\bSVIP\b|\bVIP\b/.test(upperLabel)) {
      vipNumber = 1;
    }
  }

  const isSvip =
    u.isSvip === true ||
    rawVipNum >= 13 ||
    /SUPER\s*VIP|\bSVIP\b/.test(upperLabel);

  const displayVipNumber =
    vipNumber >= 13 && u.isSvip !== true
      ? vipNumber - 12
      : vipNumber;

  const finalVipNumber = isSvip ? Math.max(1, displayVipNumber) : displayVipNumber;
  const officialName = finalVipNumber >= 1 ? OFFICIAL_VIP_TIER_NAMES[finalVipNumber] || '' : '';
  const vipName = rawCustomName || officialName;

  const normalizedLabel =
    rawLabel && upperLabel !== 'MEMBER'
      ? rawLabel
      : isSvip
        ? vipName
          ? `SVIP · VIP ${finalVipNumber} · ${vipName}`
          : `SVIP · VIP ${finalVipNumber}`
        : finalVipNumber > 0
          ? vipName
            ? `VIP ${finalVipNumber} · ${vipName}`
            : `VIP ${finalVipNumber}`
          : '';

  return {
    vipNumber: finalVipNumber,
    vipName,
    isSvip,
    vipLabel: normalizedLabel,
  };
}

export async function resolveEntryEffectForUser(
  db: any,
  userData: Record<string, any> | undefined,
  userLevel: number,
  options?: { entryAnimationsEnabled?: boolean },
): Promise<ResolvedUserEntryEffect | null> {
  if (options?.entryAnimationsEnabled === false) return null;
  await ensureDefaultEntryEffectsSeeded(db);

  const snap = await db.collection('ppEntryEffects').limit(150).get();
  if (snap.empty) return null;

  const catalog = snap.docs
    .map((d: any) => normalizeEntryEffectDoc(d.id, d.data()))
    .filter((item: EntryEffectItem) => item.active && Boolean(item.animationUrl || item.imageUrl))
    .sort((a: EntryEffectItem, b: EntryEffectItem) => a.displayOrder - b.displayOrder);

  if (!catalog.length) return null;

  const u = userData || {};
  const { vipNumber, isSvip } = extractUserVipIdentity(u);
  const equippedId = String(u.equippedEntryEffectId || u.entryEffectId || '').trim();

  const toResolved = (item: EntryEffectItem): ResolvedUserEntryEffect => ({
    id: item.id,
    name: item.name,
    category: item.category,
    bannerStyle: item.bannerStyle,
    imageUrl: item.imageUrl,
    animationUrl: item.animationUrl,
    animationType: item.animationType,
    opacity: item.opacity,
    volume: item.volume,
    durationSec: item.durationSec,
  });

  // 1. Explicitly assigned/equipped entry effect takes highest priority
  if (equippedId) {
    const found = catalog.find((c: EntryEffectItem) => c.id === equippedId);
    if (found) return toResolved(found);
  }

  // 2. First 8 VIP tiers (VIP 1–8) match their exact assigned VIP tier animation
  // (SVIP users with VIP 1–8 still show their SVIP crest + VIP tier animation unless they equipped a custom SVIP ride)
  if (vipNumber >= 1 && vipNumber <= 8) {
    const exactVipMatch = catalog.find(
      (c: EntryEffectItem) =>
        !c.isSvipOnly &&
        c.category === 'VIP' &&
        c.minVipLevel === vipNumber &&
        userLevel >= c.minLevel,
    );
    if (exactVipMatch) return toResolved(exactVipMatch);

    const officialFallback = OFFICIAL_VIP_1_TO_8_EFFECTS.find((e) => e.minVipLevel === vipNumber);
    if (officialFallback) return toResolved(officialFallback);
  }

  // 3. SVIP users (or VIP 9+ with SVIP) match active SVIP effect if configured
  if (isSvip) {
    const svipMatch = catalog.find(
      (c: EntryEffectItem) =>
        (c.isSvipOnly || c.category === 'SVIP') &&
        vipNumber >= c.minVipLevel &&
        userLevel >= c.minLevel,
    );
    if (svipMatch) return toResolved(svipMatch);
  }

  // 4. VIP 9+ match only explicitly configured VIP 9+ effects (leave VIP 9+ reserved for future pack)
  if (vipNumber >= 9) {
    const highVipMatches = catalog
      .filter(
        (c: EntryEffectItem) =>
          !c.isSvipOnly &&
          c.category === 'VIP' &&
          c.minVipLevel >= 9 &&
          vipNumber >= c.minVipLevel &&
          userLevel >= c.minLevel,
      )
      .sort((a: EntryEffectItem, b: EntryEffectItem) => b.minVipLevel - a.minVipLevel || a.displayOrder - b.displayOrder);
    if (highVipMatches.length) return toResolved(highVipMatches[0]);
  }

  return null;
}

const FIRESTORE_RAW_CHUNK_BYTES = 540 * 1024;
const MAX_THUMBNAIL_BYTES = 4 * 1024 * 1024;
const MAX_ANIMATION_BYTES = 18 * 1024 * 1024;

export async function storeEntryEffectMedia(
  db: any,
  opts: {
    kind: 'thumbnail' | 'animation';
    contentType: string;
    fileName: string;
    buffer: Buffer;
    uploadedByUid: string;
    getR2?: () => Promise<R2Creds>;
  },
): Promise<{
  mediaId: string;
  url: string;
  kind: 'thumbnail' | 'animation';
  contentType: string;
  animationType?: EntryAnimationType;
  byteLength: number;
  storage: 'firestore' | 'firestore-chunked' | 'r2-proxy';
}> {
  const { kind, buffer, uploadedByUid, getR2 } = opts;
  const cleanName = String(opts.fileName || '').trim().slice(0, 140);
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file is empty.');
  }

  let resolvedContentType = String(opts.contentType || '').split(';')[0].trim().toLowerCase();
  let animationType: EntryAnimationType | undefined;
  const lowerName = cleanName.toLowerCase();

  if (kind === 'thumbnail') {
    if (buffer.length > MAX_THUMBNAIL_BYTES) {
      throw new Error('Thumbnail image must be 4 MB or smaller.');
    }
    if (!['image/png', 'image/webp', 'image/jpeg'].includes(resolvedContentType)) {
      if (lowerName.endsWith('.png')) resolvedContentType = 'image/png';
      else if (lowerName.endsWith('.webp')) resolvedContentType = 'image/webp';
      else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) resolvedContentType = 'image/jpeg';
      else throw new Error('Thumbnail must be a PNG, WebP, or JPG image.');
    }
  } else {
    if (buffer.length > MAX_ANIMATION_BYTES) {
      throw new Error('Entry animation file must be 18 MB or smaller.');
    }
    if (lowerName.endsWith('.svga') || resolvedContentType.includes('svga')) {
      animationType = 'svga';
      resolvedContentType = 'application/octet-stream';
    } else if (lowerName.endsWith('.webm') || resolvedContentType === 'video/webm') {
      animationType = 'webm';
      resolvedContentType = 'video/webm';
    } else if (
      lowerName.endsWith('.png') ||
      lowerName.endsWith('.webp') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      ['image/png', 'image/webp', 'image/jpeg'].includes(resolvedContentType)
    ) {
      animationType = 'png';
      if (lowerName.endsWith('.webp') || resolvedContentType === 'image/webp') resolvedContentType = 'image/webp';
      else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || resolvedContentType === 'image/jpeg') resolvedContentType = 'image/jpeg';
      else resolvedContentType = 'image/png';
    } else if (resolvedContentType === 'application/octet-stream') {
      const isWebmMagic =
        buffer.length >= 4 &&
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3;
      const isPngMagic =
        buffer.length >= 4 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47;
      if (isWebmMagic) {
        animationType = 'webm';
        resolvedContentType = 'video/webm';
      } else if (isPngMagic) {
        animationType = 'png';
        resolvedContentType = 'image/png';
      } else {
        animationType = 'svga';
        resolvedContentType = 'application/octet-stream';
      }
    } else {
      throw new Error('Entry animation must be a .webm, .svga, .png, or .webp file.');
    }
  }

  const ext =
    resolvedContentType === 'video/webm'
      ? 'webm'
      : animationType === 'svga'
        ? 'svga'
        : resolvedContentType === 'image/webp'
          ? 'webp'
          : resolvedContentType === 'image/jpeg'
            ? 'jpg'
            : 'png';

  const mediaId = `ee_${kind === 'thumbnail' ? 'img' : 'anim'}_${Date.now().toString(36)}_${randomUUID().replace(/-/g, '').slice(0, 10)}`;
  const url = `/api/entry-effects/media/${mediaId}.${ext}`;
  const now = new Date();
  const docRef = db.collection('ppEntryEffectMedia').doc(mediaId);

  if (buffer.length <= FIRESTORE_RAW_CHUNK_BYTES) {
    await docRef.set({
      mediaId,
      kind,
      ext,
      fileName: cleanName || `${mediaId}.${ext}`,
      contentType: resolvedContentType,
      animationType: animationType || null,
      byteLength: buffer.length,
      storage: 'firestore',
      dataBase64: buffer.toString('base64'),
      uploadedByUid,
      createdAt: now,
    });
    return {
      mediaId,
      url,
      kind,
      contentType: resolvedContentType,
      animationType,
      byteLength: buffer.length,
      storage: 'firestore',
    };
  }

  if (getR2) {
    try {
      const storage = await getR2();
      if (storage?.accountId && storage?.accessKeyId && storage?.secretAccessKey && storage?.bucket) {
        const r2Key = `entry-effects/${mediaId}.${ext}`;
        const client = new S3Client({
          region: 'auto',
          endpoint: `https://${storage.accountId}.r2.cloudflarestorage.com`,
          credentials: {
            accessKeyId: storage.accessKeyId,
            secretAccessKey: storage.secretAccessKey,
          },
          forcePathStyle: true,
        });
        await client.send(
          new PutObjectCommand({
            Bucket: storage.bucket,
            Key: r2Key,
            Body: buffer,
            ContentType: resolvedContentType,
            CacheControl: 'public, max-age=31536000, immutable',
          }),
        );
        await docRef.set({
          mediaId,
          kind,
          ext,
          fileName: cleanName || `${mediaId}.${ext}`,
          contentType: resolvedContentType,
          animationType: animationType || null,
          byteLength: buffer.length,
          storage: 'r2-proxy',
          r2Key,
          uploadedByUid,
          createdAt: now,
        });
        return {
          mediaId,
          url,
          kind,
          contentType: resolvedContentType,
          animationType,
          byteLength: buffer.length,
          storage: 'r2-proxy',
        };
      }
    } catch (r2Err) {
      console.warn('[EntryEffectMedia] R2 upload unavailable, using Firestore chunked storage:', r2Err instanceof Error ? r2Err.message : r2Err);
    }
  }

  const chunkCount = Math.ceil(buffer.length / FIRESTORE_RAW_CHUNK_BYTES);
  if (chunkCount > 36) {
    throw new Error('Entry animation file is too large for database storage (max 18 MB).');
  }
  for (let i = 0; i < chunkCount; i++) {
    const slice = buffer.subarray(i * FIRESTORE_RAW_CHUNK_BYTES, (i + 1) * FIRESTORE_RAW_CHUNK_BYTES);
    await docRef.collection('chunks').doc(String(i).padStart(4, '0')).set({
      index: i,
      dataBase64: slice.toString('base64'),
    });
  }
  await docRef.set({
    mediaId,
    kind,
    ext,
    fileName: cleanName || `${mediaId}.${ext}`,
    contentType: resolvedContentType,
    animationType: animationType || null,
    byteLength: buffer.length,
    storage: 'firestore-chunked',
    chunkCount,
    uploadedByUid,
    createdAt: now,
  });

  return {
    mediaId,
    url,
    kind,
    contentType: resolvedContentType,
    animationType,
    byteLength: buffer.length,
    storage: 'firestore-chunked',
  };
}

export async function readEntryEffectMedia(
  db: any,
  rawParam: string,
  getR2?: () => Promise<R2Creds>,
): Promise<{ buffer: Buffer; contentType: string; fileName: string; byteLength: number } | null> {
  const mediaId = String(rawParam || '').trim().replace(/\.(png|webp|jpg|jpeg|webm|svga)$/i, '');
  if (!/^[a-zA-Z0-9_-]{6,100}$/.test(mediaId)) {
    return null;
  }
  const docRef = db.collection('ppEntryEffectMedia').doc(mediaId);
  const snap = await docRef.get();
  if (!snap.exists) return null;
  const meta = snap.data() || {};
  const contentType = String(meta.contentType || 'application/octet-stream');
  const fileName = String(meta.fileName || `${mediaId}.${meta.ext || 'bin'}`);

  if (meta.storage === 'firestore' && typeof meta.dataBase64 === 'string') {
    const buffer = Buffer.from(meta.dataBase64, 'base64');
    return { buffer, contentType, fileName, byteLength: buffer.length };
  }

  if (meta.storage === 'firestore-chunked') {
    const chunksSnap = await docRef.collection('chunks').orderBy('index', 'asc').get();
    if (chunksSnap.empty) return null;
    const parts: Buffer[] = [];
    chunksSnap.docs.forEach((d: any) => {
      const b64 = String(d.data()?.dataBase64 || '');
      if (b64) parts.push(Buffer.from(b64, 'base64'));
    });
    const buffer = Buffer.concat(parts);
    return { buffer, contentType, fileName, byteLength: buffer.length };
  }

  if (meta.storage === 'r2-proxy' && meta.r2Key && getR2) {
    const storage = await getR2();
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${storage.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: storage.accessKeyId,
        secretAccessKey: storage.secretAccessKey,
      },
      forcePathStyle: true,
    });
    const obj = await client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: String(meta.r2Key) }));
    if (!obj.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of obj.Body as any) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const buffer = Buffer.concat(chunks);
    return { buffer, contentType, fileName, byteLength: buffer.length };
  }

  return null;
}
