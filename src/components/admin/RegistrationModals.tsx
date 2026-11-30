import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  Phone,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ClubDivision,
  MemberRegistration,
  RegistrationStatus,
} from '../../types/models.ts';
import type { Locale } from '../../i18n/translations.ts';
import {
  ADVENTURER_CLASSES,
  hasImportantMedicalNotes,
  isAdventurerClass,
  PATHFINDER_CLASSES,
  UNIFORM_SIZES,
} from './AdminUtils.ts';

interface ReviewRequestModalProps {
  registration: MemberRegistration;
  locale: Locale;
  saving: boolean;
  isOwner?: boolean;
  onClose: () => void;
  onConfirmAction: (
    id: string,
    payload: {
      status: RegistrationStatus;
      assignedClass: string;
      division: ClubDivision;
      hasUniform: boolean;
      uniformSize: string | null;
      adminNotes: string | null;
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const ReviewRequestModal: React.FC<ReviewRequestModalProps> = ({
  registration,
  locale,
  saving,
  isOwner = true,
  onClose,
  onConfirmAction,
  onDelete,
}) => {
  const isAm = locale === 'am';
  const initialDivision: ClubDivision =
    registration.division === 'adventurer' ||
    isAdventurerClass(registration.assignedClass)
      ? 'adventurer'
      : 'pathfinder';
  const [division, setDivision] = useState<ClubDivision>(initialDivision);
  const [assignedClass, setAssignedClass] = useState(registration.assignedClass);
  const [hasUniform, setHasUniform] = useState(registration.hasUniform);
  const [uniformSize, setUniformSize] = useState(
    registration.uniformSize || 'M',
  );
  const [adminNotes, setAdminNotes] = useState(registration.adminNotes || '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const hasMedical = hasImportantMedicalNotes(registration.medicalNotes);
  const availableClasses =
    division === 'adventurer' ? ADVENTURER_CLASSES : PATHFINDER_CLASSES;

  const handleDivisionChange = (nextDiv: ClubDivision) => {
    setDivision(nextDiv);
    const list: readonly string[] =
      nextDiv === 'adventurer' ? ADVENTURER_CLASSES : PATHFINDER_CLASSES;
    if (!list.includes(assignedClass)) {
      setAssignedClass(nextDiv === 'adventurer' ? 'Busy Bee' : 'Friend');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
        <div
          className={`text-white px-6 py-4 flex items-center justify-between border-b ${
            division === 'adventurer'
              ? 'bg-[#800020] border-[#600018]'
              : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {division === 'adventurer'
                ? isAm
                  ? 'የአድቬንቸረር ክለብ (4–9) · የምዝገባ ጥያቄ ንባብ'
                  : 'Adventurer Club (Ages 4–9) · Registration Review'
                : isAm
                  ? 'የጎዳና ፈላጊ ክለብ (10–15) · የምዝገባ ጥያቄ ንባብ'
                  : 'Pathfinder Club (Ages 10–15) · Read & Confirm Request'}
            </p>
            <h2 className="text-lg font-extrabold tracking-tight mt-0.5">
              {registration.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-200 hover:text-white rounded-md hover:bg-black/20 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Status, Division & Timestamp Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 font-bold rounded-md uppercase tracking-wide ${
                  division === 'adventurer'
                    ? 'bg-[#800020]/10 text-[#800020] border border-[#800020]/25'
                    : 'bg-slate-100 text-[#0F172A] border border-slate-200'
                }`}
              >
                {division === 'adventurer' ? 'Adventurer' : 'Pathfinder'}
              </span>
              <span
                className={`px-2 py-0.5 font-bold rounded-md uppercase tracking-wide ${
                  registration.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : registration.status === 'declined'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {registration.status}
              </span>
            </div>
            <span className="font-mono-tabular text-slate-500">
              {isAm ? 'የተላከበት ቀን:' : 'Submitted:'}{' '}
              {new Date(registration.submittedAt).toLocaleString()}
            </span>
          </div>

          {/* Youth & Guardian Full Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isAm ? 'የወጣቱ መረጃ' : 'Youth Profile'}
              </h3>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{isAm ? 'ሙሉ ስም:' : 'Full Name:'}</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
                    {registration.fullName}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{isAm ? 'ዕድሜ:' : 'Age:'}</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0F172A]">
                    {registration.age} {isAm ? 'ዓመት' : 'years'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{isAm ? 'ጾታ:' : 'Gender:'}</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {registration.gender}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">
                    {isAm ? 'የተጠየቀው ክፍል:' : 'Requested Class:'}
                  </dt>
                  <dd className="font-bold text-[#B45309]">
                    {registration.assignedClass}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isAm ? 'የወላጅና የአደጋ ጊዜ ስልክ' : 'Parent & Emergency Contact'}
              </h3>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{isAm ? 'ወላጅ:' : 'Parent:'}</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
                    {registration.parentName}
                  </dd>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <dt className="text-slate-500">{isAm ? 'ስልክ:' : 'Phone:'}</dt>
                  <dd>
                    <a
                      href={`tel:${registration.parentPhone}`}
                      className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#B45309] hover:underline"
                    >
                      <Phone className="w-3 h-3" />
                      {registration.parentPhone}
                    </a>
                  </dd>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <dt className="text-slate-500">
                    {isAm ? 'ተጨማሪ ስልክ:' : 'Emergency:'}
                  </dt>
                  <dd className="font-mono-tabular text-slate-700">
                    {registration.emergencyContact ? (
                      <a
                        href={`tel:${registration.emergencyContact}`}
                        className="hover:underline"
                      >
                        {registration.emergencyContact}
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Rule 3 Verification Readout: Quiz Score, Pledge & Short Bio */}
          {(registration.verificationScore != null ||
            registration.pledgeConfirmed ||
            registration.bio) && (
            <div className="rounded-lg p-4 border border-slate-200 bg-[#F8FAFC] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#B45309]" />
                  <span>
                    {isAm
                      ? 'የማረጋገጫ ፈተና፣ ቃል ኪዳን እና አጭር የሕይወት ታሪክ'
                      : 'Verification Quiz, Pledge & Applicant Bio'}
                  </span>
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                  {registration.verificationScore != null && (
                    <span
                      className={`px-2 py-0.5 font-bold rounded border ${
                        registration.verificationScore >= 60
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {isAm ? 'የፈተና ውጤት:' : 'Quiz Score:'}{' '}
                      {registration.verificationScore}%
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 font-semibold rounded border ${
                      registration.pledgeConfirmed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>
                      {registration.pledgeConfirmed
                        ? isAm
                          ? 'ቃል ኪዳን ተረጋግጧል'
                          : 'Pledge Confirmed'
                        : isAm
                          ? 'ቃል ኪዳን አልተረጋገጠም'
                          : 'Pledge Not Checked'}
                    </span>
                  </span>
                </div>
              </div>
              {registration.bio && (
                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1">
                    <FileText className="w-3 h-3 text-[#B45309]" />
                    <span>{isAm ? 'አጭር የግል ታሪክ (Bio)' : 'Short Bio'}</span>
                  </div>
                  <p className="text-xs text-[#0F172A] leading-relaxed whitespace-pre-wrap">
                    {registration.bio}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Medical & Allergy Readout */}
          <div
            className={`rounded-lg p-4 border ${
              hasMedical
                ? 'bg-amber-50/70 border-amber-300'
                : 'bg-[#F8FAFC] border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              {hasMedical && (
                <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
              )}
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {isAm ? 'የጤና፣ አለርጂና ምግብ ማስታወሻ' : 'Medical, Allergy & Dietary Notes'}
              </h3>
            </div>
            <p className="text-sm text-[#0F172A] whitespace-pre-wrap leading-relaxed">
              {registration.medicalNotes ||
                (isAm ? 'ምንም የጤና ማስታወሻ አልተጻፈም።' : 'No medical or allergy notes provided.')}
            </p>
          </div>

          {/* Leader Adjustments Before Confirming */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የክለብ ክፍል (Division)' : 'Club Division'}
              </span>
              <select
                value={division}
                onChange={(e) =>
                  handleDivisionChange(e.target.value as ClubDivision)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                <option value="pathfinder">Pathfinder (10–15)</option>
                <option value="adventurer">Adventurer (4–9)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የተመደበ ክፍል' : 'Assign Class'}
              </span>
              <select
                value={assignedClass}
                onChange={(e) => setAssignedClass(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                {availableClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የዩኒፎርም መጠን' : 'Uniform Size'}
              </span>
              <select
                value={uniformSize}
                onChange={(e) => setUniformSize(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {UNIFORM_SIZES.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasUniform}
                onChange={(e) => setHasUniform(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#0F172A]"
              />
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ዩኒፎርም / ስካርፍ አለው' : 'Has Uniform'}
              </span>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              {isAm
                ? 'የአመራር ማስታወሻ (ውስጣዊ)'
                : 'Leadership Review Notes (Internal)'}
            </span>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder={
                isAm
                  ? 'ለምሳሌ፦ ወላጅ ተደውሎላቸዋል፣ የሰንበት አቀባበል ተዘጋጅቷል...'
                  : 'e.g., Called parent on Friday; assigned to Eagle unit; needs scarf...'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>

          {registration.reviewedBy && (
            <p className="text-[11px] text-slate-500 font-mono-tabular">
              {isAm ? 'መጨረሻ የታየው በ:' : 'Last reviewed by:'}{' '}
              {registration.reviewedBy}
              {registration.reviewedAt
                ? ` · ${new Date(registration.reviewedAt).toLocaleString()}`
                : ''}
            </p>
          )}
        </div>

        {/* Footer Decision Actions */}
        <div className="bg-[#F8FAFC] border-t border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            {!isOwner ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Lock className="w-3.5 h-3.5 text-[#B45309]" />
                <span>
                  {isAm
                    ? 'መሰረዝ ለዋናው ባለቤት ብቻ የተፈቀደ ነው'
                    : 'Delete restricted to Primary Owner'}
                </span>
              </span>
            ) : !confirmDelete ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg border border-red-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAm ? 'ጥያቄውን ሰርዝ' : 'Delete Request'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onDelete(registration.id)}
                  className="px-3 py-2 text-xs font-bold bg-[#DC2626] text-white rounded-lg hover:bg-red-700 cursor-pointer"
                >
                  {isAm ? 'አዎ፣ ሰርዝ' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {isAm ? 'ተመለስ' : 'Cancel'}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {registration.status !== 'pending' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  onConfirmAction(registration.id, {
                    status: 'pending',
                    assignedClass,
                    division,
                    hasUniform,
                    uniformSize,
                    adminNotes: adminNotes.trim() || null,
                  })
                }
                className="px-3.5 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {isAm ? 'በመጠባበቅ ላይ አድርግ' : 'Keep Pending'}
              </button>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onConfirmAction(registration.id, {
                  status: 'declined',
                  assignedClass,
                  division,
                  hasUniform,
                  uniformSize,
                  adminNotes: adminNotes.trim() || null,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-red-200 bg-white text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{isAm ? 'አትቀበል (Decline)' : 'Decline'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onConfirmAction(registration.id, {
                  status: 'approved',
                  assignedClass,
                  division,
                  hasUniform,
                  uniformSize,
                  adminNotes: adminNotes.trim() || null,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {saving
                  ? isAm
                    ? 'በማስቀመጥ ላይ...'
                    : 'Saving...'
                  : isAm
                    ? 'አጽድቅና ወደ አባላት ዝርዝር አስገባ'
                    : 'Confirm Member'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface MemberFormPayload {
  fullName: string;
  age: number;
  gender: 'Male' | 'Female';
  division: ClubDivision;
  assignedClass: string;
  parentName: string;
  parentPhone: string;
  emergencyContact: string | null;
  uniformSize: string | null;
  hasUniform: boolean;
  medicalNotes: string | null;
  bio: string | null;
  adminNotes: string | null;
  status: RegistrationStatus;
}

interface MemberFormModalProps {
  mode: 'create' | 'edit';
  initial?: MemberRegistration | null;
  locale: Locale;
  saving: boolean;
  errorMsg: string | null;
  onClose: () => void;
  onSubmit: (payload: MemberFormPayload) => Promise<void>;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  mode,
  initial,
  locale,
  saving,
  errorMsg,
  onClose,
  onSubmit,
}) => {
  const isAm = locale === 'am';
  const initialDiv: ClubDivision =
    initial?.division === 'adventurer' ||
    (initial?.assignedClass ? isAdventurerClass(initial.assignedClass) : false)
      ? 'adventurer'
      : 'pathfinder';
  const [division, setDivision] = useState<ClubDivision>(initialDiv);
  const [fullName, setFullName] = useState(initial?.fullName || '');
  const [age, setAge] = useState(String(initial?.age ?? 12));
  const [gender, setGender] = useState<'Male' | 'Female'>(
    initial?.gender || 'Male',
  );
  const [assignedClass, setAssignedClass] = useState(
    initial?.assignedClass || 'Explorer',
  );
  const [parentName, setParentName] = useState(initial?.parentName || '');
  const [parentPhone, setParentPhone] = useState(initial?.parentPhone || '');
  const [emergencyContact, setEmergencyContact] = useState(
    initial?.emergencyContact || '',
  );
  const [uniformSize, setUniformSize] = useState(initial?.uniformSize || 'M');
  const [hasUniform, setHasUniform] = useState(initial?.hasUniform ?? false);
  const [medicalNotes, setMedicalNotes] = useState(initial?.medicalNotes || '');
  const [bio, setBio] = useState(initial?.bio || '');
  const [adminNotes, setAdminNotes] = useState(initial?.adminNotes || '');
  const [status, setStatus] = useState<RegistrationStatus>(
    initial?.status || 'approved',
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const mapAgeToClass = (n: number, div: ClubDivision) => {
    if (div === 'adventurer') {
      if (n <= 4) return 'Little Lamb';
      if (n === 5) return 'Eager Beaver';
      if (n === 6) return 'Busy Bee';
      if (n === 7) return 'Sunbeam';
      if (n === 8) return 'Builder';
      return 'Helping Hand';
    }
    if (n <= 10) return 'Friend';
    if (n === 11) return 'Companion';
    if (n === 12) return 'Explorer';
    if (n === 13) return 'Ranger';
    if (n === 14) return 'Voyager';
    return 'Guide';
  };

  const handleDivisionChange = (nextDiv: ClubDivision) => {
    setDivision(nextDiv);
    const defaultAge = nextDiv === 'adventurer' ? 6 : 12;
    if (mode === 'create') {
      setAge(String(defaultAge));
      setAssignedClass(mapAgeToClass(defaultAge, nextDiv));
    } else {
      const n = Number(age) || defaultAge;
      setAssignedClass(mapAgeToClass(n, nextDiv));
    }
  };

  const handleAgeChange = (val: string) => {
    setAge(val);
    if (mode === 'create') {
      const n = Number(val);
      if (Number.isInteger(n) && n >= 1 && n <= 120) {
        setAssignedClass(mapAgeToClass(n, division));
      }
    }
  };

  const classOptions =
    division === 'adventurer' ? ADVENTURER_CLASSES : PATHFINDER_CLASSES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      fullName: fullName.trim(),
      age: Number(age),
      gender,
      division,
      assignedClass,
      parentName: parentName.trim(),
      parentPhone: parentPhone.trim(),
      emergencyContact: emergencyContact.trim() || null,
      uniformSize: uniformSize || null,
      hasUniform,
      medicalNotes: medicalNotes.trim() || null,
      bio: bio.trim() || null,
      adminNotes: adminNotes.trim() || null,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto"
      >
        <div
          className={`text-white px-6 py-4 flex items-center justify-between border-b ${
            division === 'adventurer'
              ? 'bg-[#800020] border-[#600018]'
              : 'bg-[#0F172A] border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-extrabold tracking-tight">
              {mode === 'create'
                ? division === 'adventurer'
                  ? isAm
                    ? 'አዲስ የአድቬንቸረር አባል ጨምር'
                    : 'Add Registered Adventurer Member'
                  : isAm
                    ? 'አዲስ የተመዘገበ አባል ጨምር'
                    : 'Add Registered Pathfinder Member'
                : isAm
                  ? `የአባል መረጃ አስተካክል · ${initial?.fullName}`
                  : `Edit Member · ${initial?.fullName}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-200 hover:text-white rounded-md hover:bg-black/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Club Division Switcher */}
          <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => handleDivisionChange('pathfinder')}
              className={`py-2 text-xs font-bold rounded-md cursor-pointer ${
                division === 'pathfinder'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {isAm
                ? 'ጎዳና ፈላጊ (Pathfinder · 10–15)'
                : 'Pathfinder Club (Ages 10–15)'}
            </button>
            <button
              type="button"
              onClick={() => handleDivisionChange('adventurer')}
              className={`py-2 text-xs font-bold rounded-md cursor-pointer ${
                division === 'adventurer'
                  ? 'bg-[#800020] text-white'
                  : 'text-slate-600 hover:text-[#800020]'
              }`}
            >
              {isAm
                ? 'አድቬንቸረር (Adventurer · 4–9)'
                : 'Adventurer Club (Ages 4–9)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-2 block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የወጣቱ ሙሉ ስም *' : 'Youth Full Name *'}
              </span>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ዕድሜ *' : 'Age *'}
              </span>
              <input
                type="number"
                required
                min={1}
                max={120}
                value={age}
                onChange={(e) => handleAgeChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ጾታ *' : 'Gender *'}
              </span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="Male">{isAm ? 'ወንድ (Male)' : 'Male'}</option>
                <option value="Female">{isAm ? 'ሴት (Female)' : 'Female'}</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {division === 'adventurer'
                  ? isAm
                    ? 'የአድቬንቸረር ክፍል *'
                    : 'Adventurer Class *'
                  : isAm
                    ? 'የጎዳና ፈላጊ ክፍል *'
                    : 'Pathfinder Class *'}
              </span>
              <select
                value={assignedClass}
                onChange={(e) => setAssignedClass(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                {classOptions.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የምዝገባ ሁኔታ' : 'Membership Status'}
              </span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as RegistrationStatus)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                <option value="approved">
                  {isAm ? 'የተረጋገጠ (Approved)' : 'Approved (Confirmed)'}
                </option>
                <option value="pending">
                  {isAm ? 'በመጠባበቅ ላይ (Pending)' : 'Pending Request'}
                </option>
                <option value="declined">
                  {isAm ? 'ውድቅ የተደረገ (Declined)' : 'Declined'}
                </option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የወላጅ ስም *' : 'Parent / Guardian Name *'}
              </span>
              <input
                type="text"
                required
                minLength={2}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የወላጅ ስልክ *' : 'Parent Phone *'}
              </span>
              <input
                type="tel"
                required
                placeholder="+251 9..."
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ተጨማሪ የአደጋ ጊዜ ስልክ' : 'Emergency Contact'}
              </span>
              <input
                type="tel"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የዩኒፎርም መጠን' : 'Uniform Size'}
              </span>
              <select
                value={uniformSize}
                onChange={(e) => setUniformSize(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {UNIFORM_SIZES.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </label>

            <label className="sm:col-span-2 flex items-center gap-2 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={hasUniform}
                onChange={(e) => setHasUniform(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#0F172A]"
              />
              <span className="text-xs font-semibold text-slate-700">
                {isAm
                  ? 'ወጣቱ ዩኒፎርም / ስካርፍ ተቀብሏል'
                  : 'Member already has an official uniform / scarf'}
              </span>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              {isAm ? 'አጭር የግል ታሪክ (Bio)' : 'Short Bio / Personal Interests'}
            </span>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={
                isAm
                  ? 'የአባሉ ዝንባሌ፣ ትምህርት ወይም የክለብ ተሳትፎ...'
                  : 'Member testimony, interests, or club background...'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              {isAm ? 'የጤና / አለርጂ ማስታወሻ' : 'Medical / Allergy Notes'}
            </span>
            <textarea
              rows={2}
              value={medicalNotes}
              onChange={(e) => setMedicalNotes(e.target.value)}
              placeholder={isAm ? 'ከሌለ «የለም» ይበሉ' : 'Allergies, conditions, or None'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              {isAm ? 'የአመራር ማስታወሻ' : 'Leadership Notes'}
            </span>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder={
                isAm
                  ? 'የቡድን ምደባ፣ ክፍያ ወይም የስካርፍ ማስታወሻ...'
                  : 'Unit assignment, dues, scarf status...'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>
        </div>

        <div className="bg-[#F8FAFC] border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            {isAm ? 'ዝጋ' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {saving
                ? isAm
                  ? 'በማስቀመጥ ላይ...'
                  : 'Saving...'
                : mode === 'create'
                  ? isAm
                    ? 'አባሉን መዝግብ'
                    : 'Save Registered Member'
                  : isAm
                    ? 'ለውጦችን አስቀምጥ'
                    : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
