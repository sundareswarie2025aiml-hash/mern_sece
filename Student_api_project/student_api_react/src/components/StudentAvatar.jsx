import { useState } from 'react';
import { getAvatarTone, getInitials } from '../utils/studentHelpers';

export default function StudentAvatar({ name, src, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const tone = getAvatarTone(name || '');
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <img
        src={src}
        alt={`${name || 'Student'} profile`}
        className={`student-avatar student-avatar--${size}`}
        onError={() => setFailedSrc(src)}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`student-avatar student-avatar--fallback student-avatar--${size}`}
      style={{
        '--avatar-bg': tone.bg,
        '--avatar-color': tone.text,
        '--avatar-dark-color': tone.darkText,
      }}
      aria-label={name || 'Student'}
    >
      {getInitials(name)}
    </div>
  );
}
