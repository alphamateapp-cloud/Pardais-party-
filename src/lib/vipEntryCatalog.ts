export interface OfficialVipTierEntry {
  vipNumber: number;
  id: string;
  vipName: string;
  effectName: string;
  animationUrl: string;
  animationType: 'webm';
  opacity: number;
  volume: number;
  durationSec: number;
  /** Vertical focal point for top/bottom cropped cinematic playback */
  cropPosition: string;
}

/**
 * Official VIP 1–16 names matching VIP_FRAMES in src/App.tsx.
 * VIP 1–8 have dedicated cropped, semi-transparent entry animations assigned below;
 * VIP 9–16 remain reserved for future animations.
 */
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

export const OFFICIAL_SVIP_TIER_NAMES: Record<number, string> = {
  1: 'Celestial Emperor',
  2: 'Frost Sovereign',
  3: 'Phoenix Ascendant',
  4: 'Azure Dragon Lord',
  5: 'Galactic Infinity',
  6: 'Lionheart King',
  7: 'Heavenly Archangel',
  8: 'Shadow Overlord',
};

/**
 * Official Entry Animations for the first 8 VIP tiers (VIP 1 through VIP 8).
 * Videos are referenced directly from /assets/aistudio/*.webm and rendered with
 * top/bottom cinematic cropping + gift-style semi-transparency.
 */
export const OFFICIAL_VIP_1_TO_8_ENTRIES: OfficialVipTierEntry[] = [
  {
    vipNumber: 1,
    id: 'entry-vip-1',
    vipName: OFFICIAL_VIP_TIER_NAMES[1],
    effectName: 'VIP 1 · Stealth Night Superbike',
    animationUrl: '/assets/aistudio/14848_a908311b.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 54%',
  },
  {
    vipNumber: 2,
    id: 'entry-vip-2',
    vipName: OFFICIAL_VIP_TIER_NAMES[2],
    effectName: 'VIP 2 · Neon Cyber Superbike',
    animationUrl: '/assets/aistudio/14853_2dca1204.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 54%',
  },
  {
    vipNumber: 3,
    id: 'entry-vip-3',
    vipName: OFFICIAL_VIP_TIER_NAMES[3],
    effectName: 'VIP 3 · Royal White Falcon',
    animationUrl: '/assets/aistudio/14821_501cae4e.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 48%',
  },
  {
    vipNumber: 4,
    id: 'entry-vip-4',
    vipName: OFFICIAL_VIP_TIER_NAMES[4],
    effectName: 'VIP 4 · Celestial Winged Pegasus',
    animationUrl: '/assets/aistudio/14845_c44ea927.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 48%',
  },
  {
    vipNumber: 5,
    id: 'entry-vip-5',
    vipName: OFFICIAL_VIP_TIER_NAMES[5],
    effectName: 'VIP 5 · Royal Gold Luxury SUV',
    animationUrl: '/assets/aistudio/14865_77524c65.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 54%',
  },
  {
    vipNumber: 6,
    id: 'entry-vip-6',
    vipName: OFFICIAL_VIP_TIER_NAMES[6],
    effectName: 'VIP 6 · Royal Gold Helicopter',
    animationUrl: '/assets/aistudio/14874_9b3cfaae.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 48%',
  },
  {
    vipNumber: 7,
    id: 'entry-vip-7',
    vipName: OFFICIAL_VIP_TIER_NAMES[7],
    effectName: 'VIP 7 · Golden Sunset Private Jet',
    animationUrl: '/assets/aistudio/14868_d82e7b6a.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 50%',
  },
  {
    vipNumber: 8,
    id: 'entry-vip-8',
    vipName: OFFICIAL_VIP_TIER_NAMES[8],
    effectName: 'VIP 8 · Emperor Dark Gold Armor',
    animationUrl: '/assets/aistudio/14871_3a3ead92.webm',
    animationType: 'webm',
    opacity: 0.78,
    volume: 0.8,
    durationSec: 8.5,
    cropPosition: '50% 46%',
  },
];

export const OFFICIAL_VIP_ENTRY_BY_NUMBER: Record<number, OfficialVipTierEntry> = Object.fromEntries(
  OFFICIAL_VIP_1_TO_8_ENTRIES.map((item) => [item.vipNumber, item]),
);

export function getOfficialVipTierName(vipNumber: number): string {
  const num = Math.floor(Number(vipNumber || 0));
  return OFFICIAL_VIP_TIER_NAMES[num] || (num > 0 ? `VIP ${num}` : '');
}

export function getOfficialVipEntryAnimation(vipNumber: number): OfficialVipTierEntry | null {
  const num = Math.floor(Number(vipNumber || 0));
  if (num < 1 || num > 8) return null;
  return OFFICIAL_VIP_ENTRY_BY_NUMBER[num] || null;
}

export function getCropPositionForAnimationUrl(url?: string, vipNumber?: number): string {
  const clean = String(url || '').trim();
  if (clean) {
    const byUrl = OFFICIAL_VIP_1_TO_8_ENTRIES.find((item) => clean.includes(item.animationUrl));
    if (byUrl) return byUrl.cropPosition;
  }
  if (vipNumber && OFFICIAL_VIP_ENTRY_BY_NUMBER[vipNumber]) {
    return OFFICIAL_VIP_ENTRY_BY_NUMBER[vipNumber].cropPosition;
  }
  return '50% 50%';
}
