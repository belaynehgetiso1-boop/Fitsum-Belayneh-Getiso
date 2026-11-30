import type { MemberRegistration } from '../../types/models.ts';

export const PRIMARY_ADMIN_EMAIL = 'belaynehgetiso1@gmail.com';
export const OFFICIAL_NON_ADMIN_EMAIL = 'menorahpathfinders@gmail.com';

export const PATHFINDER_CLASSES = [
  'Friend',
  'Companion',
  'Explorer',
  'Ranger',
  'Voyager',
  'Guide',
] as const;

export const ADVENTURER_CLASSES = [
  'Little Lamb',
  'Eager Beaver',
  'Busy Bee',
  'Sunbeam',
  'Builder',
  'Helping Hand',
] as const;

export const ALL_CLUB_CLASSES = [
  ...PATHFINDER_CLASSES,
  ...ADVENTURER_CLASSES,
] as const;

export function isAdventurerClass(cls: string): boolean {
  return (ADVENTURER_CLASSES as readonly string[]).includes(cls);
}

export const UNIFORM_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;

export const PRESET_COVERS = [
  {
    url: '/assets/aistudio/photo_2026-11-24_06-57-24_5463130a.jpg',
    label: 'Durame Church Hall & Menorah Banner',
  },
  {
    url: '/assets/aistudio/photo_2026-11-24_06-58-51_98550a8d.jpg',
    label: 'Full Uniformed Club Group',
  },
  {
    url: '/assets/aistudio/photo_2026-11-24_07-06-11_5edebf0b.jpg',
    label: 'Highland Mountain Hike Viewpoint',
  },
  {
    url: '/assets/aistudio/photo_2026-11-24_06-57-53_f17c5215.jpg',
    label: 'Uniform Drill & Formation',
  },
  {
    url: '/assets/aistudio/photo_2026-11-24_06-57-11_a4f08c8c.jpg',
    label: 'OneVoice27 Mission Campaign',
  },
  {
    url: '/assets/aistudio/photo_2026-11-24_06-57-33_98f88802.jpg',
    label: 'Pathfinder Scarf & Honor Sash Portrait',
  },
  {
    url: '/assets/adventurers/adventurer_hero.jpg',
    label: 'Adventurer Club Welcome Banner',
  },
  {
    url: '/assets/adventurers/adventurer_family_camp.jpg',
    label: 'Adventurer Family Camp',
  },
  {
    url: '/assets/adventurers/adventurer_crafts.jpg',
    label: 'Adventurer Crafts & Awards',
  },
  {
    url: '/assets/adventurers/adventurer_investiture.jpg',
    label: 'Adventurer Investiture Service',
  },
] as const;

export async function compressImageToWebP(
  file: File,
): Promise<{ dataUrl: string; originalKb: number; compressedKb: number }> {
  const originalKb = Math.round(file.size / 1024);
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image file.'));
      el.src = bitmapUrl;
    });

    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/webp', 0.8);
    const compressedKb = Math.round((dataUrl.length * 0.75) / 1024);
    return { dataUrl, originalKb, compressedKb };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function exportRegistrationsCsv(
  rows: MemberRegistration[],
  filenamePrefix: string,
) {
  const headers = [
    'Division',
    'Full Name',
    'Age',
    'Gender',
    'Club Class',
    'Parent Name',
    'Parent Phone',
    'Emergency Contact',
    'Uniform Size',
    'Has Uniform',
    'Verification Score',
    'Pledge Confirmed',
    'Bio',
    'Medical Notes',
    'Status',
    'Leadership Notes',
    'Reviewed By',
    'Reviewed At',
    'Submitted At',
  ];
  const escapeCell = (val: unknown) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const csvRows = rows.map((r) =>
    [
      r.division === 'adventurer' ? 'Adventurer' : 'Pathfinder',
      r.fullName,
      r.age,
      r.gender,
      r.assignedClass,
      r.parentName,
      r.parentPhone,
      r.emergencyContact || '',
      r.uniformSize || '',
      r.hasUniform ? 'Yes' : 'No',
      r.verificationScore != null ? `${r.verificationScore}%` : '',
      r.pledgeConfirmed ? 'Yes' : 'No',
      r.bio || '',
      r.medicalNotes || '',
      r.status,
      r.adminNotes || '',
      r.reviewedBy || '',
      r.reviewedAt || '',
      r.submittedAt,
    ]
      .map(escapeCell)
      .join(','),
  );
  const csv = [headers.join(','), ...csvRows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function hasImportantMedicalNotes(notes: string | null): boolean {
  if (!notes) return false;
  const trimmed = notes.trim().toLowerCase();
  return (
    trimmed.length > 0 &&
    trimmed !== 'none' &&
    trimmed !== 'n/a' &&
    trimmed !== 'የለም' &&
    trimmed !== '-'
  );
}
