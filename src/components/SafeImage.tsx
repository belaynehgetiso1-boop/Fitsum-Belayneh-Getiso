import React, { useState } from 'react';
import { PathfinderEmblem } from './PathfinderEmblem.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);
  const { user, registrationStatus, isAdmin, isOwner, isTeacher } = useAuth();
  const isConfirmedMember = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );

  const handleUnauthorizedMediaSave = (e: React.SyntheticEvent) => {
    if (isConfirmedMember) return;
    e.preventDefault();
  };

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <PathfinderEmblem className="w-12 h-12 mb-3 opacity-90" />
        <p className="text-xs font-medium text-slate-300 max-w-[20ch] leading-snug">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full select-none"
      data-protected-media={!isConfirmedMember ? 'true' : undefined}
      onContextMenu={handleUnauthorizedMediaSave}
      onDragStart={handleUnauthorizedMediaSave}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy={
          src.startsWith('/') ? 'strict-origin-when-cross-origin' : 'no-referrer'
        }
        loading="lazy"
        draggable={isConfirmedMember}
        onContextMenu={handleUnauthorizedMediaSave}
        onDragStart={handleUnauthorizedMediaSave}
        onError={() => setFailed(true)}
        className={`${className} ${!isConfirmedMember ? 'select-none' : ''}`}
      />
    </div>
  );
};
