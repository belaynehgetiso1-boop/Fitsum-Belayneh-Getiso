import React from 'react';
import { ArrowLeft, LogOut, ShieldAlert, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { AppShutdownPayload } from '../lib/contentProtection.ts';

interface AppShutdownScreenProps {
  shutdown: AppShutdownPayload;
  onDismiss: () => void;
}

export const AppShutdownScreen: React.FC<AppShutdownScreenProps> = ({
  shutdown,
  onDismiss,
}) => {
  const { locale, setLocale } = useRouter();
  const isAm = locale === 'am';
  const {
    user,
    registrationStatus,
    error: authError,
    signInWithGoogle,
    logout,
  } = useAuth();

  return (
    <div
      data-shutdown-screen="true"
      className="fixed inset-0 z-[100] bg-[#050814]/95 backdrop-blur-md text-white flex items-center justify-center p-4 sm:p-6 select-none overflow-y-auto"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="app-shutdown-heading"
    >
      <div className="max-w-lg w-full bg-[#0F172A] border border-amber-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>
              {isAm ? 'የደህንነት ማስጠንቀቂያ' : 'SECURITY WARNING'}
            </span>
          </div>
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`px-2 py-1 text-[11px] font-bold rounded cursor-pointer ${
                locale === 'en'
                  ? 'bg-[#F59E0B] text-[#0F172A]'
                  : 'text-slate-300'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('am')}
              className={`px-2 py-1 text-[11px] font-bold rounded cursor-pointer ${
                locale === 'am'
                  ? 'bg-[#F59E0B] text-[#0F172A]'
                  : 'text-slate-300'
              }`}
            >
              አማ
            </button>
          </div>
        </div>

        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1
            id="app-shutdown-heading"
            className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
          >
            {isAm
              ? 'የተጠበቀ ይዘት ተሸፍኗል'
              : 'Protected Content Obscured'}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {isAm ? shutdown.reasonAm : shutdown.reasonEn}
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-4 space-y-2 text-xs text-slate-300">
          <p className="font-bold text-amber-300">
            {isAm
              ? 'ለምን ይህ ማስጠንቀቂያ ታየ?'
              : 'Why was protected content obscured?'}
          </p>
          <p className="leading-relaxed">
            {isAm
              ? 'ስክሪንሾት መውሰድ፣ ገጽ ማተም ወይም ስክሪን መቅዳት በአስተዳዳሪ/ባለቤት ላልተረጋገጡ ተጠቃሚዎች ተከልክሏል። መደበኛ ጉብኝትዎን መቀጠል ወይም በተረጋገጠ መለያዎ መግባት ይችላሉ።'
              : 'Screen capture, printing, and screen recording are restricted until your account is approved by a Club Admin or the Owner. You may return to normal browsing or sign in with an approved account.'}
          </p>
          <p className="text-[11px] font-mono-tabular text-slate-400 pt-1">
            {isAm ? 'ክስተት፦ ' : 'Signal: '}
            {shutdown.violationType}
          </p>
        </div>

        {authError && (
          <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-200">
            {authError}
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 space-y-3">
          <button
            type="button"
            onClick={onDismiss}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-xl hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isAm ? 'ወደ መደበኛ እይታ ተመለስ' : 'Return to Normal Browsing'}
            </span>
          </button>

          {!user ? (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold bg-slate-800 text-slate-100 border border-slate-700 rounded-xl hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-amber-400" />
              <span>
                {isAm
                  ? 'በGoogle ይግቡ (ለተረጋገጡ አባላት)'
                  : 'Sign in with Google (Approved Members)'}
              </span>
            </button>
          ) : (
            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 space-y-1">
                <p className="font-bold text-amber-300">
                  {isAm
                    ? `የገቡበት መለያ፦ ${user.email}`
                    : `Signed in as: ${user.email}`}
                </p>
                <p>
                  {registrationStatus === 'pending'
                    ? isAm
                      ? 'የአባልነት ጥያቄዎ በአስተዳዳሪ/ባለቤት መረጋገጥን እየጠበቀ ነው።'
                      : 'Your membership is currently awaiting Admin/Owner approval. You can still browse public pages normally.'
                    : isAm
                      ? 'ይህ መለያ ገና የአስተዳዳሪ/ባለቤት ፈቃድ የለውም።'
                      : 'This account does not yet have Admin/Owner-approved download access.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700 rounded-xl hover:bg-slate-700 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{isAm ? 'ውጣ (Sign Out)' : 'Sign Out'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
