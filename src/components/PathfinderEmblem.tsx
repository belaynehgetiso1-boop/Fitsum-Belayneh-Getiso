import React from 'react';

export const OFFICIAL_MENORAH_LOGO_URL =
  '/assets/aistudio/photo_2026-11-19_03-18-29__2__c11be86c.jpg';

export const PathfinderEmblem: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <img
    src={OFFICIAL_MENORAH_LOGO_URL}
    alt="Menorah Pathfinder Club Official Logo — Burning Bright, Leading the Way"
    referrerPolicy="strict-origin-when-cross-origin"
    className={`rounded-full object-cover bg-white border-2 border-[#F59E0B] shadow-md ${className}`}
  />
);
