import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  PauseCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { SiteSettings } from '../types/models.ts';
import {
  ADVENTURER_CLASSES,
  suggestAdventurerClassForAge,
} from '../lib/adventurerCurriculum.ts';

interface AdventurerRegisterPageProps {
  siteSettings?: SiteSettings | null;
}

export const AdventurerRegisterPage: React.FC<AdventurerRegisterPageProps> = ({
  siteSettings,
}) => {
  const { locale, t, navigate } = useRouter();
  const {
    user,
    loading: authLoading,
    error: authError,
    signInWithGoogle,
    getIdToken,
    refreshMemberStatus,
  } = useAuth();
  const isAm = locale === 'am';

  const [email, setEmail] = useState(user?.email || '');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState<string>('6');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [assignedClass, setAssignedClass] = useState<string>('Busy Bee');
  const [parentName, setParentName] = useState(user?.displayName || '');
  const [parentPhone, setParentPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [uniformSize, setUniformSize] = useState('XS');
  const [hasUniform, setHasUniform] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    fullName: string;
    assignedClass: string;
  } | null>(null);

  useEffect(() => {
    if (user?.email && !email) setEmail(user.email);
    if (user?.displayName && !parentName) setParentName(user.displayName);
  }, [user?.email, user?.displayName, email, parentName]);

  const handleAgeChange = (val: string) => {
    setAge(val);
    const num = Number(val);
    if (Number.isInteger(num) && num >= 1 && num <= 120) {
      setAssignedClass(suggestAdventurerClassForAge(num));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!consentChecked) {
      setErrorMsg(
        isAm
          ? 'እባክዎ የወላጅ ፈቃድ ሳጥኑን ምልክት ያድርጉ።'
          : 'Please confirm parent/guardian consent before submitting.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          division: 'adventurer',
          email: email.trim() || undefined,
          fullName,
          age: Number(age),
          gender,
          assignedClass,
          parentName,
          parentPhone,
          emergencyContact,
          uniformSize,
          hasUniform,
          medicalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.register.errorGeneric);
      } else {
        setSubmittedRecord({
          fullName: data.registration.fullName,
          assignedClass: data.registration.assignedClass,
        });
        await refreshMemberStatus();
      }
    } catch {
      setErrorMsg(t.register.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFullName('');
    setAge('6');
    setGender('Male');
    setAssignedClass('Busy Bee');
    setEmergencyContact('');
    setUniformSize('XS');
    setHasUniform(false);
    setMedicalNotes('');
    setConsentChecked(false);
    setSubmittedRecord(null);
    setErrorMsg(null);
  };

  const selectedMeta =
    ADVENTURER_CLASSES.find((c) => c.id === assignedClass) ||
    ADVENTURER_CLASSES[2];

  return (
    <div className="bg-[#FFFDF8]">
      {/* Warm Burgundy Header */}
      <section className="bg-[#800020] text-white py-12 border-b-4 border-[#F59E0B]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('adventurers')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FDE68A] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {isAm ? 'ወደ አድቬንቸረር ገጽ ተመለስ' : 'Back to Adventurers Portal'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="text-xs font-semibold text-rose-100 hover:text-white underline cursor-pointer"
            >
              {isAm
                ? 'ዕድሜ 10+ ከሆኑ ወደ ጎዳና ፈላጊ ምዝገባ ይሂዱ →'
                : 'Ages 10+? Switch to Pathfinder Registration →'}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#FDE68A] flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#F59E0B] fill-current" />
              <span>
                {isAm
                  ? 'የሜኖራ አድቬንቸረር ክለብ (ዕድሜ 4–9) · በአንድ አመራር የሚተዳደር'
                  : 'Menorah Adventurer Club (Ages 4–9) · Durame SDA Church'}
              </span>
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
              {isAm
                ? 'የአድቬንቸረር ልጆች አባልነት ምዝገባ'
                : 'Adventurer Club Child Registration'}
            </h1>
            <p className="text-sm sm:text-base text-rose-100 leading-relaxed max-w-2xl">
              {isAm
                ? 'ከትንሹ በግ (4 ዓመት) እስከ ረዳት እጅ (9 ዓመት) ያሉ ሕፃናትን በወላጅ ፈቃድ ይመዝግቡ። መረጃዎ በሚስጥር በክለብ አመራር ብቻ ይታያል።'
                : 'Register children from Little Lamb (Age 4) through Helping Hand (Age 9). Submissions go straight to the unified Menorah Club Leadership Admin Portal.'}
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {authLoading ? (
            <div className="bg-white border border-amber-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : !user ? (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#800020] text-[#FDE68A] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="max-w-lg mx-auto space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                  {isAm
                    ? 'በGoogle መለያ የተረጋገጠ የወላጅ ምዝገባ'
                    : 'Verified Google Account Required'}
                </p>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  {isAm
                    ? 'ልጅዎን ለመመዝገብ በGoogle መለያዎ ይግቡ'
                    : 'Sign In with Google to Register Your Child'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isAm
                    ? 'የልጆችንና የቤተሰቦችን ደህንነት ለመጠበቅ አዲስ አባላት የሚመዘገቡት በተረጋገጠ የGoogle መለያ ብቻ ነው።'
                    : 'To protect children’s privacy and verify parent/guardian identity, please sign in with your Google account before submitting Adventurer registration.'}
                </p>
              </div>
              {authError && (
                <div
                  role="alert"
                  className="max-w-md mx-auto p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {authError}
                </div>
              )}
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-extrabold bg-[#800020] text-white rounded-xl hover:bg-[#660019] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#FDE68A]" />
                <span>
                  {isAm
                    ? 'በGoogle መለያ ይግቡ እና ይመዝገቡ'
                    : 'Sign in with Google to Register'}
                </span>
              </button>
            </div>
          ) : siteSettings && !siteSettings.registrationOpen ? (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 space-y-4">
              <div className="flex items-start gap-4">
                <PauseCircle className="w-8 h-8 text-[#800020] shrink-0" />
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-[#0F172A]">
                    {isAm ? 'ምዝገባ ለጊዜው ተዘግቷል' : 'Registration Currently Paused'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isAm
                      ? siteSettings.registrationClosedMessageAm ||
                        'የአባልነት ምዝገባ ለጊዜው ተዘግቷል።'
                      : siteSettings.registrationClosedMessageEn ||
                        'Club registration is currently paused.'}
                  </p>
                </div>
              </div>
              <a
                href={`tel:${(siteSettings.clubPhone || '+251954274584').replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 text-sm font-mono-tabular font-bold text-[#800020]"
              >
                <Phone className="w-4 h-4" />
                <span>{siteSettings.clubPhone || '+251 954 274 584'}</span>
              </a>
            </div>
          ) : submittedRecord ? (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-10 space-y-6">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-[#0F172A]">
                    {isAm
                      ? 'የአድቬንቸረር ምዝገባው ተልኳል!'
                      : 'Adventurer Registration Received!'}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {isAm
                      ? 'ልጅዎን በሜኖራ አድቬንቸረር ክለብ ስላስመዘገቡ እናመሰግናለን። የክለቡ ጸሐፊ በወላጅ ስልክ በቅርቡ ይገናኙዎታል።'
                      : 'Thank you for enrolling your child in Menorah Adventurer Club. Our Club Secretary will review the submission in the Leadership Admin Portal and contact you shortly.'}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#0F172A]">
                      {submittedRecord.fullName}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className="px-2.5 py-0.5 text-xs font-extrabold text-white rounded-md"
                      style={{ backgroundColor: selectedMeta.colorHex }}
                    >
                      {submittedRecord.assignedClass}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => navigate('adventurers')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#800020] text-white rounded-xl hover:bg-[#660019] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                  <span>
                    {isAm
                      ? 'ወደ አድቬንቸረር ፖርታል ሂድ'
                      : 'Explore Adventurer Portal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 text-xs font-bold border border-amber-300 bg-[#FFFBEB] text-[#800020] rounded-xl hover:bg-amber-100 cursor-pointer"
                >
                  {isAm ? 'ሌላ ልጅ መዝግብ' : 'Register Another Child'}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-amber-200 rounded-2xl p-6 sm:p-10 space-y-7 shadow-sm"
            >
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isAm
                      ? 'የተረጋገጠ የወላጅ Google መለያ፡'
                      : 'Verified Google Account:'}
                  </span>
                  <span className="font-mono-tabular text-[#0F172A]">
                    {user.email}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {isAm
                    ? 'ምዝገባው በአስተዳዳሪ ይገመገማል'
                    : 'Reviewed by Club Admin / Owner'}
                </span>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium"
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Select Adventurer Class */}
              <div className="space-y-3 pb-6 border-b border-amber-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A]">
                      {isAm
                        ? '1. የአድቬንቸረር ክፍል ይምረጡ *'
                        : '1. Select Adventurer Class (Ages 4–9) *'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isAm
                        ? 'ዕድሜ ሲያስገቡ በራስ-ሰር ይመረጣል፣ ወይም ክፍሉን ይንኩ።'
                        : 'Entering child’s age selects the suggested level automatically, or pick a class below.'}
                    </p>
                  </div>
                  <span
                    className="px-3 py-1 text-xs font-extrabold text-white rounded-md"
                    style={{ backgroundColor: selectedMeta.colorHex }}
                  >
                    {isAm ? selectedMeta.nameAm : selectedMeta.nameEn}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {ADVENTURER_CLASSES.map((cls) => {
                    const active = assignedClass === cls.id;
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => setAssignedClass(cls.id)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#800020] text-white border-[#800020] ring-2 ring-[#F59E0B]'
                            : 'bg-[#FFFDF8] text-[#0F172A] border-amber-200 hover:border-[#800020]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: cls.colorHex }}
                          />
                          <span
                            className={`text-[10px] font-mono-tabular font-bold ${
                              active ? 'text-[#FDE68A]' : 'text-[#800020]'
                            }`}
                          >
                            {isAm ? cls.ageLabelAm : cls.ageLabelEn}
                          </span>
                        </div>
                        <div className="text-xs font-extrabold">
                          {cls.nameEn}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            active ? 'text-rose-100' : 'text-slate-500'
                          }`}
                        >
                          {isAm ? cls.gradeAm : cls.gradeEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Child & Parent Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {isAm ? 'የልጁ ሙሉ ስም *' : 'Child’s Full Name *'}
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {isAm
                      ? 'የተረጋገጠ የወላጅ Google ኢሜይል'
                      : 'Verified Parent / Family Google Email'}
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="family@gmail.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.age} *
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    required
                    value={age}
                    onChange={(e) => handleAgeChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.gender} *
                  </span>
                  <select
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value === 'Female' ? 'Female' : 'Male')
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  >
                    <option value="Male">{t.register.male}</option>
                    <option value="Female">{t.register.female}</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {isAm ? 'የአድቬንቸረር ክፍል *' : 'Adventurer Class *'}
                  </span>
                  <select
                    value={assignedClass}
                    onChange={(e) => setAssignedClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  >
                    {ADVENTURER_CLASSES.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {isAm
                          ? `${opt.nameAm} (${opt.ageLabelAm})`
                          : `${opt.nameEn} (${opt.ageLabelEn} · ${opt.gradeEn})`}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.uniformSize}
                  </span>
                  <select
                    value={uniformSize}
                    onChange={(e) => setUniformSize(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  >
                    <option value="XXS">XXS (Age 4–5)</option>
                    <option value="XS">XS (Age 6–7)</option>
                    <option value="S">S (Age 8–9)</option>
                    <option value="M">M</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.parentName} *
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.parentPhone} *
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="+251 9..."
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5 md:col-span-2">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.emergencyContact}
                  </span>
                  <input
                    type="tel"
                    placeholder="+251 9..."
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>

                <label className="block space-y-1.5 md:col-span-2">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.medicalNotes}
                  </span>
                  <textarea
                    rows={3}
                    placeholder={t.register.medicalPlaceholder}
                    value={medicalNotes}
                    onChange={(e) => setMedicalNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </label>
              </div>

              <div className="space-y-4 pt-2 border-t border-amber-100">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasUniform}
                    onChange={(e) => setHasUniform(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-[#800020]"
                  />
                  <span className="text-sm text-slate-700">
                    {isAm
                      ? 'ልጁ የወይን ጠጅ የአድቬንቸረር ስካርፍ / ዩኒፎርም አለው'
                      : 'Child already has an official burgundy Adventurer scarf/uniform'}
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-[#800020]"
                  />
                  <span className="text-sm font-medium text-[#0F172A] leading-relaxed">
                    {isAm
                      ? 'እንደ ወላጅ/አሳዳጊ ልጄ በሜኖራ አድቬንቸረር ክለብ የሰንበት መርሐ ግብሮች፣ እደ ጥበብ እና የቤተሰብ ጉዞዎች እንዲሳተፍ ፈቃዴን እሰጣለሁ። *'
                      : 'As parent/guardian, I consent to my child participating in Menorah Adventurer Club Sabbath activities, crafts, and supervised family outings. *'}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3 text-sm font-extrabold bg-[#800020] text-white rounded-xl hover:bg-[#660019] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? t.register.submittingButton
                  : isAm
                    ? 'የአድቬንቸረር ምዝገባን አስገባ'
                    : 'Submit Adventurer Registration'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
