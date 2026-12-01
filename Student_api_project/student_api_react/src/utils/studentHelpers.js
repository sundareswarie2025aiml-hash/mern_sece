export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB, matching backend upload.middleware.js

export const SUGGESTED_COURSES = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science',
  'Business Administration',
];

export const YEAR_OPTIONS = [1, 2, 3, 4];

export function validateImageFile(file) {
  if (!file) return null;

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ALLOWED_IMAGE_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return 'Only JPG, JPEG, PNG, and WEBP images are allowed.';
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Profile image must be 2 MB or smaller.';
  }

  return null;
}

export function validateStudentForm({ name, course, year, profileImage }) {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Name is required and must be at least 2 characters.';
  }

  if (!course || course.trim().length === 0) {
    errors.course = 'Course is required.';
  }

  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 4) {
    errors.year = 'Year must be a whole number between 1 and 4.';
  }

  if (profileImage) {
    const fileError = validateImageFile(profileImage);
    if (fileError) {
      errors.profileImage = fileError;
    }
  }

  return errors;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTES = [
  { bg: 'rgba(99, 102, 241, 0.14)', text: '#4f46e5', darkText: '#a5b4fc' },
  { bg: 'rgba(14, 165, 233, 0.14)', text: '#0284c7', darkText: '#7dd3fc' },
  { bg: 'rgba(16, 185, 129, 0.14)', text: '#059669', darkText: '#6ee7b7' },
  { bg: 'rgba(245, 158, 11, 0.14)', text: '#d97706', darkText: '#fcd34d' },
  { bg: 'rgba(236, 72, 153, 0.14)', text: '#db2777', darkText: '#f9a8d4' },
  { bg: 'rgba(139, 92, 246, 0.14)', text: '#7c3aed', darkText: '#c4b5fd' },
];

export function getAvatarTone(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_PALETTES.length;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatYearLabel(year) {
  const num = Number(year);
  if (num === 1) return '1st Year';
  if (num === 2) return '2nd Year';
  if (num === 3) return '3rd Year';
  if (num === 4) return '4th Year';
  return `Year ${year}`;
}
