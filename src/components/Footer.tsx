import React from 'react';
import { CloudOff, Mail, Phone, Send, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { SiteSettings } from '../types/models.ts';
import { PathfinderEmblem } from './PathfinderEmblem.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { openOfflineManager } from '../lib/offlineStorage.ts';

interface FooterProps {
  siteSettings?: SiteSettings | null;
}

export const Footer: React.FC<FooterProps> = ({ siteSettings }) => {
  const { locale, t, navigate } = useRouter();
  const { user, hasJoined } = useAuth();
  const alreadyJoined = Boolean(user && hasJoined);
  const clubPhone = siteSettings?.clubPhone || '+251 954 274 584';
  const clubEmail = siteSettings?.clubEmail || 'menorahpathfinders@gmail.com';
  const telegramSlug = (siteSettings?.telegramHandle || '@brightmenorah').replace(/^@/, '');
  const tiktokSlug = (siteSettings?.tiktokHandle || '@brightmenorah').replace(/^@/, '');

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <PathfinderEmblem className="w-10 h-10 shrink-0" />
              <div>
                <p className="text-base font-bold text-white">{t.brand.fullName}</p>
                <p className="text-xs text-amber-400">{t.brand.churchName}</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-slate-400">
              {t.brand.meaningLabel} — {t.brand.meaningText}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('classes')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.classes}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('classroom')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.classroom}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('adventurers')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.adventurers}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('adventurers-register')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {locale === 'am' ? 'የአድቬንቸረርስ ምዝገባ' : 'Adventurer Registration'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.courses}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('progress')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {locale === 'am' ? 'የጎዳና ፈላጊ ሂደት' : 'Pathfinder Progress'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('events')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.events}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('gallery')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.gallery}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('leadership')}
                  className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  {t.nav.leadership}
                </button>
              </li>
              {!alreadyJoined && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="hover:text-[#F59E0B] transition-colors cursor-pointer"
                  >
                    {t.nav.join}
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">
              {t.footer.officialChannels}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`tel:${clubPhone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#F59E0B] transition-colors font-mono-tabular"
                >
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{clubPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${clubEmail}`}
                  className="inline-flex items-center gap-2 hover:text-[#F59E0B] transition-colors"
                >
                  <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{clubEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${telegramSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#F59E0B] transition-colors"
                >
                  <Send className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Telegram: @{telegramSlug}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://tiktok.com/@${tiktokSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#F59E0B] transition-colors"
                >
                  <span className="w-4 h-4 inline-flex items-center justify-center text-amber-400 font-bold text-xs">
                    ♪
                  </span>
                  <span>TikTok: @{tiktokSlug}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="footer" />
            <button
              type="button"
              data-pwa-ui="true"
              onClick={openOfflineManager}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CloudOff className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {locale === 'am' ? 'ከመስመር ውጭ ሁነታ' : 'Offline Mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.footer.adminPortal}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
