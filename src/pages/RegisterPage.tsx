import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  PauseCircle,
  Phone,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { SiteSettings } from '../types/models.ts';

interface VerificationQuestion {
  id: string;
  type: 'mcq' | 'tf';
  promptEn: string;
  promptAm: string;
  optionsEn: string[];
  optionsAm: string[];
  correctIndex: number;
}

const VERIFICATION_QUESTIONS: VerificationQuestion[] = [
  {
    id: 'vq-1',
    type: 'mcq',
    promptEn: 'What does the three-sided Pathfinder triangle represent?',
    promptAm: 'ባለሦስት ማዕዘኑ የጎዳና ፈላጊ ምልክት ምንን ይወክላል?',
    optionsEn: [
      'Mental, physical, and spiritual growth',
      'Only outdoor camping games',
      'Three school exam terms',
    ],
    optionsAm: [
      'የአእምሮ፣ የአካል እና የመንፈሳዊ ሕይወት ዕድገት',
      'የውጪ ጨዋታዎችን ብቻ',
      'ሦስት የትምህርት ቤት ፈተናዎችን',
    ],
    correctIndex: 0,
  },
  {
    id: 'vq-2',
    type: 'mcq',
    promptEn: 'What is the official Pathfinder Motto?',
    promptAm: 'የጎዳና ፈላጊ ክለብ ይፋዊ መሪ ቃል ምንድን ነው?',
    optionsEn: [
      'Faster and Stronger',
      'The love of Christ constrains me',
      'Always Win Every Game',
    ],
    optionsAm: [
      'ሁልጊዜ ፈጣን መሆን',
      'የክርስቶስ ፍቅር ግድ ይለኛል',
      'ሁሉንም ውድድር ማሸነፍ',
    ],
    correctIndex: 1,
  },
  {
    id: 'vq-3',
    type: 'mcq',
    promptEn:
      'What was our Durame club originally named in 2009 E.C. before becoming Menorah?',
    promptAm: 'የዱራሜ ክለባችን በ2009 ዓ.ም «ሜኖራ» ከመባሉ በፊት የመጀመሪያ ስሙ ማን ነበር?',
    optionsEn: ['Remnant (ሬምናንት)', 'Babylon', 'Sparta'],
    optionsAm: ['ሬምናንት (Remnant)', 'ባቢሎን', 'ስፓርታ'],
    correctIndex: 0,
  },
  {
    id: 'vq-4',
    type: 'tf',
    promptEn:
      'True or False: The Pathfinder Law includes keeping the Morning Watch and caring for your body.',
    promptAm:
      'እውነት ወይም ሐሰት፡ የጎዳና ፈላጊ ሕግ የማለዳ ጥበቃን ማክበርና ሰውነትን መጠበቅን ያካትታል።',
    optionsEn: ['True', 'False'],
    optionsAm: ['እውነት', 'ሐሰት'],
    correctIndex: 0,
  },
  {
    id: 'vq-5',
    type: 'tf',
    promptEn:
      'True or False: Pathfinders should stay silent and never help their church or neighbors.',
    promptAm:
      'እውነት ወይም ሐሰት፡ ጎዳና ፈላጊዎች ቤተክርስቲያንንም ሆነ ጎረቤቶችን መርዳት የለባቸውም።',
    optionsEn: ['True', 'False'],
    optionsAm: ['እውነት', 'ሐሰት'],
    correctIndex: 1,
  },
  {
    id: 'vq-6',
    type: 'tf',
    promptEn:
      'True or False: Menorah means golden lampstand—calling youth to shine Christ’s light.',
    promptAm:
      'እውነት ወይም ሐሰት፡ ሜኖራ ማለት የወርቅ መቅረዝ ሲሆን ወጣቶች የክርስቶስን ብርሃን እንዲያበሩ ይጠራል።',
    optionsEn: ['True', 'False'],
    optionsAm: ['እውነት', 'ሐሰት'],
    correctIndex: 0,
  },
];

const CLASS_OPTIONS = [
  {
    value: 'Friend',
    ageLabel: '10',
    hex: '#1D4ED8',
    labelEn: 'Friend (Age 10)',
    labelAm: 'ጓደኛ (10 ዓመት)',
    focusEn: 'Friendship with Jesus & basic safety',
    focusAm: 'ከኢየሱስ ጋር ወዳጅነትና መሠረታዊ ደህንነት',
  },
  {
    value: 'Companion',
    ageLabel: '11',
    hex: '#DC2626',
    labelEn: 'Companion (Age 11)',
    labelAm: 'ባልደረባ (11 ዓመት)',
    focusEn: 'Scripture habits & neighborhood kindness',
    focusAm: 'የመጽሐፍ ቅዱስ ንባብና ደግነት',
  },
  {
    value: 'Explorer',
    ageLabel: '12',
    hex: '#15803D',
    labelEn: 'Explorer (Age 12)',
    labelAm: 'አሳሽ (12 ዓመት)',
    focusEn: 'Nature study, compass & overnight camp',
    focusAm: 'ተፈጥሮ፣ ኮምፓስና የአዳር ካምፕ',
  },
  {
    value: 'Ranger',
    ageLabel: '13',
    hex: '#475569',
    labelEn: 'Ranger (Age 13)',
    labelAm: 'ተጓዥ (13 ዓመት)',
    focusEn: 'Trail leadership, cooking & flag drill',
    focusAm: 'የጉዞ አመራርና የባንዲራ ሥርዓት',
  },
  {
    value: 'Voyager',
    ageLabel: '14',
    hex: '#991B1B',
    labelEn: 'Voyager (Age 14)',
    labelAm: 'መንገደኛ (14 ዓመት)',
    focusEn: 'Mentoring younger units & endurance',
    focusAm: 'ታናናሾችን መርዳትና ጽናት',
  },
  {
    value: 'Guide',
    ageLabel: '15+',
    hex: '#B45309',
    labelEn: 'Guide (Age 15+)',
    labelAm: 'መሪ (15+ ዓመት)',
    focusEn: 'Senior readiness & Master Guide prep',
    focusAm: 'ከፍተኛ አመራርና ለማስተር ጋይድ ዝግጅት',
  },
];

function suggestClassForAge(age: number): string {
  if (age <= 10) return 'Friend';
  if (age === 11) return 'Companion';
  if (age === 12) return 'Explorer';
  if (age === 13) return 'Ranger';
  if (age === 14) return 'Voyager';
  return 'Guide';
}

interface RegisterPageProps {
  siteSettings?: SiteSettings | null;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ siteSettings }) => {
  const { locale, t, navigate } = useRouter();
  const {
    user,
    loading: authLoading,
    error: authError,
    hasJoined,
    registrationStatus,
    assignedClass: joinedClass,
    memberFullName,
    signInWithGoogle,
    getIdToken,
    refreshMemberStatus,
  } = useAuth();
  const isAm = locale === 'am';

  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [age, setAge] = useState<string>('12');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [assignedClass, setAssignedClass] = useState('Explorer');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [uniformSize, setUniformSize] = useState('M');
  const [hasUniform, setHasUniform] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState('');
  const [bio, setBio] = useState('');
  const [pledgeConfirmed, setPledgeConfirmed] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizFeedback, setShowQuizFeedback] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    fullName: string;
    assignedClass: string;
  } | null>(null);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
    if (user?.displayName && !fullName) {
      setFullName(user.displayName);
    }
  }, [user?.email, user?.displayName, email, fullName]);

  const handleAgeChange = (val: string) => {
    setAge(val);
    const num = Number(val);
    if (Number.isInteger(num) && num >= 1 && num <= 120) {
      setAssignedClass(suggestClassForAge(num));
    }
  };

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = VERIFICATION_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.correctIndex,
  ).length;
  const verificationScore = Math.round(
    (correctCount / VERIFICATION_QUESTIONS.length) * 100,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (bio.trim().length < 10) {
      setErrorMsg(
        isAm
          ? 'እባክዎ ስለ ራስዎ አጭር የሕይወት ታሪክ (ቢያንስ 10 ፊደላት) ይጻፉ።'
          : 'Please write a short personal biography (at least 10 characters).',
      );
      return;
    }
    if (!pledgeConfirmed) {
      setErrorMsg(
        isAm
          ? 'እባክዎ የጎዳና ፈላጊ ቃል ኪዳንን አንብበው ያረጋግጡ።'
          : 'Please read and confirm the Pathfinder Pledge before joining.',
      );
      return;
    }
    if (answeredCount < VERIFICATION_QUESTIONS.length) {
      setShowQuizFeedback(true);
      setErrorMsg(
        isAm
          ? 'እባክዎ ምዝገባውን ከማስገባትዎ በፊት ሁሉንም የማረጋገጫ ፈተና ጥያቄዎች ይመልሱ።'
          : 'Please answer all multiple-choice and True/False verification questions before submitting.',
      );
      return;
    }
    if (verificationScore < 60) {
      setShowQuizFeedback(true);
      setErrorMsg(
        isAm
          ? `የማረጋገጫ ፈተና ውጤትዎ ${verificationScore}% ነው። ለመቀላቀል ቢያንስ 60% (4/6) ያስፈልጋል።`
          : `Your verification quiz score is ${verificationScore}%. At least 60% (4/6) is required to verify Pathfinder readiness.`,
      );
      return;
    }
    if (!consentChecked) {
      setErrorMsg(t.register.errorGeneric);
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
          division: 'pathfinder',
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
          bio: bio.trim(),
          pledgeConfirmed,
          verificationScore,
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
    setEmail('');
    setAge('12');
    setGender('Male');
    setAssignedClass('Explorer');
    setParentName('');
    setParentPhone('');
    setEmergencyContact('');
    setUniformSize('M');
    setHasUniform(false);
    setMedicalNotes('');
    setBio('');
    setPledgeConfirmed(false);
    setQuizAnswers({});
    setShowQuizFeedback(false);
    setConsentChecked(false);
    setSubmittedRecord(null);
    setErrorMsg(null);
  };

  const selectedClassMeta =
    CLASS_OPTIONS.find((c) => c.value === assignedClass) || CLASS_OPTIONS[2];
  const joinedClassMeta =
    CLASS_OPTIONS.find((c) => c.value === joinedClass) || CLASS_OPTIONS[0];

  const showAlreadyJoinedBanner =
    Boolean(user && hasJoined && !showFamilyForm && !submittedRecord);

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#0F172A] text-white py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-amber-400">
            {t.brand.churchName}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            {t.register.pageTitle}
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            {t.register.pageSubtitle}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {authLoading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : !user ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0F172A] text-amber-400 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="max-w-lg mx-auto space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                  {isAm
                    ? 'በGoogle መለያ የተረጋገጠ ምዝገባ'
                    : 'Verified Google Account Required'}
                </p>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  {isAm
                    ? 'ክለቡን ለመቀላቀል በGoogle መለያዎ ይግቡ'
                    : 'Sign In with Google to Join Menorah Club'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isAm
                    ? 'የአባላትን ደህንነትና ግላዊነት ለመጠበቅ አዲስ አባላት የሚመዘገቡት በራሳቸው በተረጋገጠ የGoogle መለያ ብቻ ነው። ከገቡ በኋላ ምዝገባዎ ለአስተዳዳሪ/ባለቤት ማረጋገጫ ይላካል።'
                    : 'To protect club privacy and verify member identity, new members must sign in with their Google account before submitting registration. Once approved by Admins or the Primary Owner, your class portal and downloads unlock.'}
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
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-xl hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isAm
                    ? 'በGoogle መለያ ይግቡ እና ይመዝገቡ'
                    : 'Sign in with Google to Register'}
                </span>
              </button>
            </div>
          ) : showAlreadyJoinedBanner ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isAm ? 'ቀድመው አባል ሆነዋል' : 'Already Joined Menorah Club'}
                      </span>
                    </span>
                    <h2 className="text-2xl font-extrabold text-[#0F172A]">
                      {memberFullName || user?.displayName}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {isAm
                        ? 'መለያዎ ቀድሞውኑ ከሜኖራ ጎዳና ፈላጊ ክለብ ጋር ተመዝግቧልና የግል መረጃዎ በአመራሮች ብቻ ይጠበቃል።'
                        : 'Your account is already registered with Menorah Pathfinder Club and categorized into your class.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-1.5">
                  <span
                    className="px-3 py-1 text-xs font-extrabold text-white rounded-md"
                    style={{ backgroundColor: joinedClassMeta.hex }}
                  >
                    {isAm ? joinedClassMeta.labelAm : joinedClassMeta.labelEn}
                  </span>
                  {registrationStatus && (
                    <span className="text-[11px] font-mono-tabular font-semibold text-slate-500 capitalize">
                      {isAm ? 'ሁኔታ: ' : 'Status: '}
                      {registrationStatus}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('courses')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {isAm ? 'የኮርስ ፖርታሉን ክፈት' : 'Open Courses Portal'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('progress')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-amber-400" />
                    <span>
                      {isAm ? 'የግል ፖርታሌን ክፈት' : 'My Private Portal'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowFamilyForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 bg-[#F8FAFC] text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>
                    {isAm
                      ? 'ሌላ የቤተሰብ አባል መዝግብ'
                      : 'Register Another Family Member'}
                  </span>
                </button>
              </div>
            </div>
          ) : siteSettings && !siteSettings.registrationOpen ? (
            <div className="bg-white border border-amber-200 rounded-xl p-8 sm:p-10 space-y-5">
              <div className="flex items-start gap-4">
                <PauseCircle className="w-8 h-8 text-[#B45309] shrink-0" />
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-[#0F172A]">
                    {isAm
                      ? 'ምዝገባ ለጊዜው ተዘግቷል'
                      : 'Registration Currently Paused'}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {isAm
                      ? siteSettings.registrationClosedMessageAm ||
                        'የአባልነት ምዝገባ ለጊዜው ተዘግቷል። ለበለጠ መረጃ የክለቡን ጸሐፊ ያግኙ።'
                      : siteSettings.registrationClosedMessageEn ||
                        'Youth registration is temporarily paused between club terms. Contact our Club Secretary for assistance.'}
                  </p>
                </div>
              </div>
              <a
                href={`tel:${(siteSettings.clubPhone || '+251954274584').replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 text-sm font-mono-tabular font-semibold text-[#B45309]"
              >
                <Phone className="w-4 h-4" />
                <span>{siteSettings.clubPhone || '+251 954 274 584'}</span>
              </a>
            </div>
          ) : submittedRecord ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-[#0F172A]">
                    {t.register.successTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {t.register.successBody}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#0F172A]">
                      {submittedRecord.fullName}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className="px-2.5 py-0.5 text-xs font-extrabold text-white rounded-md"
                      style={{
                        backgroundColor:
                          CLASS_OPTIONS.find(
                            (c) => c.value === submittedRecord.assignedClass,
                          )?.hex || '#0F172A',
                      }}
                    >
                      {submittedRecord.assignedClass}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <a
                  href="tel:+251954274584"
                  className="inline-flex items-center gap-2 text-sm font-mono-tabular font-semibold text-[#B45309]"
                >
                  <Phone className="w-4 h-4" />
                  <span>+251 954 274 584</span>
                </a>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('courses')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {isAm ? 'ኮርሶችን ጀምር' : 'Start Pathfinder Courses'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('progress')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>
                      {isAm ? 'የግል ፖርታሌን ይመልከቱ' : 'Open My Portal'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 text-xs font-bold border border-slate-300 bg-white text-[#0F172A] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {t.register.registerAnother}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-7"
            >
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isAm
                      ? 'የተረጋገጠ የGoogle መለያ፡'
                      : 'Verified Google Account:'}
                  </span>
                  <span className="font-mono-tabular text-[#0F172A]">
                    {user.email}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {isAm
                    ? 'በአስተዳዳሪ ከተረጋገጡ በኋላ ማውረድ ይከፈታል'
                    : 'Pending Admin/Owner confirmation after submission'}
                </span>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 font-medium"
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Visual Pathfinder Class Categorization */}
              <div className="space-y-3 pb-6 border-b border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A]">
                      {isAm
                        ? '1. የጎዳና ፈላጊ ክፍል ምደባ (Pathfinder Class Category)'
                        : '1. Select Your Pathfinder Class Category *'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isAm
                        ? 'እያንዳንዱ አባል በክፍሉ ሥር ይመደባል። ዕድሜ ሲያስገቡ በራስ-ሰር ይመረጣል፣ ወይም ክፍልዎን ይንኩ።'
                        : 'Every registrant is categorized under their Pathfinder class. Entering age suggests a class automatically, or pick your class directly below.'}
                    </p>
                  </div>
                  <span
                    className="px-3 py-1 text-xs font-extrabold text-white rounded-md"
                    style={{ backgroundColor: selectedClassMeta.hex }}
                  >
                    {isAm
                      ? selectedClassMeta.labelAm
                      : selectedClassMeta.labelEn}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {CLASS_OPTIONS.map((cls) => {
                    const active = assignedClass === cls.value;
                    return (
                      <button
                        key={cls.value}
                        type="button"
                        onClick={() => setAssignedClass(cls.value)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A] ring-2 ring-[#F59E0B]'
                            : 'bg-[#F8FAFC] text-[#0F172A] border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: cls.hex }}
                          />
                          <span
                            className={`text-[10px] font-mono-tabular font-bold ${
                              active ? 'text-amber-400' : 'text-slate-500'
                            }`}
                          >
                            {isAm ? `${cls.ageLabel} ዓ.` : `Age ${cls.ageLabel}`}
                          </span>
                        </div>
                        <div className="text-xs font-extrabold">{cls.value}</div>
                        <div
                          className={`text-[10px] leading-snug mt-1 ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {isAm ? cls.focusAm : cls.focusEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Member Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.fullName} *
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {isAm
                      ? 'የአባል Google ኢሜይል (ለግል ፖርታል)'
                      : 'Verified Google Email (Links to Private Portal)'}
                  </span>
                  <input
                    type="email"
                    required
                    readOnly={!showFamilyForm && Boolean(user?.email)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="youth@gmail.com"
                    className={`w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B] ${
                      !showFamilyForm && user?.email
                        ? 'bg-slate-100 cursor-not-allowed'
                        : ''
                    }`}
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  >
                    <option value="Male">{t.register.male}</option>
                    <option value="Female">{t.register.female}</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.assignedClass} *
                  </span>
                  <select
                    value={assignedClass}
                    onChange={(e) => setAssignedClass(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  >
                    {CLASS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isAm ? opt.labelAm : opt.labelEn}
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  >
                    <option value="XS">XS</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {t.register.parentName} *
                  </span>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono-tabular text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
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
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </label>
              </div>

              {/* Step 3: Short Biography, Pathfinder Pledge & Verification Quiz */}
              <div className="space-y-6 pt-4 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-[#B45309]" />
                      <span>
                        {isAm
                          ? '3. የግል ታሪክ፣ ቃል ኪዳን እና የጎዳና ፈላጊ ማረጋገጫ ፈተና *'
                          : '3. Short Biography, Pathfinder Pledge & Verification Quiz *'}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isAm
                        ? 'ክለቡን ከመቀላቀልዎ በፊት አጭር የሕይወት ታሪክ፣ የቃል ኪዳን ማረጋገጫና ቀላል የብቃት ጥያቄዎችን ይሙሉ።'
                        : 'Before joining the platform, please introduce yourself, confirm the Pathfinder Pledge, and complete the 6 verification questions.'}
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-md bg-[#0F172A] text-white text-xs font-mono-tabular font-bold">
                    {isAm ? 'ውጤት: ' : 'Quiz Score: '}
                    {answeredCount}/{VERIFICATION_QUESTIONS.length} ({verificationScore}%)
                  </div>
                </div>

                {/* Short Biography */}
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {isAm
                      ? 'አጭር የግል ታሪክ (Bio — ትምህርት፣ ዝንባሌና ለምን መቀላቀል እንደሚፈልጉ) *'
                      : 'Short Biography / Personal Information (School, interests & why you want to join) *'}
                  </span>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={
                      isAm
                        ? 'ምሳሌ፡ በዱራሜ ትምህርት ቤት 6ኛ ክፍል ነኝ፤ መዝሙርና የተፈጥሮ ጉዞ እወዳለሁ፣ በሜኖራ ክለብ ኢየሱስን ማገልገል እፈልጋለሁ።'
                        : 'Example: I am a student in Durame who loves Scripture study, hiking, and community service, and I want to grow in Menorah Pathfinder Club.'
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </label>

                {/* Pathfinder Pledge Verification */}
                <div className="rounded-xl bg-[#0F172A] text-white p-5 space-y-3 border border-slate-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {t.ideals.pledgeTitle}
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    {t.ideals.pledgeText}
                  </p>
                  <label className="flex items-start gap-3 pt-2 border-t border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pledgeConfirmed}
                      onChange={(e) => setPledgeConfirmed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-500 text-[#F59E0B] focus:ring-[#F59E0B]"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-amber-300">
                      {isAm
                        ? 'የጎዳና ፈላጊ ቃል ኪዳንን አንብቤ በእግዚአብሔር ጸጋ ለመጠበቅ ቃል ገብቻለሁ። *'
                        : 'I have read the Pathfinder Pledge and commit, by God’s grace, to live by it. *'}
                    </span>
                  </label>
                </div>

                {/* Multiple Choice + True/False Questions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {isAm
                        ? 'የማረጋገጫ ጥያቄዎች (ባለብዙ ምርጫ እና እውነት/ሐሰት)'
                        : 'Pathfinder Verification Quiz (Multiple-Choice & True/False)'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowQuizFeedback(true)}
                      className="text-xs font-bold text-[#B45309] hover:underline cursor-pointer"
                    >
                      {isAm ? 'መልሶቼን አረጋግጥ' : 'Check Answers'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {VERIFICATION_QUESTIONS.map((q, idx) => {
                      const chosen = quizAnswers[q.id];
                      const isCorrect = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="text-[#B45309]">
                              {q.type === 'mcq'
                                ? isAm
                                  ? `ጥያቄ ${idx + 1} · ምርጫ`
                                  : `Q${idx + 1} · Multiple Choice`
                                : isAm
                                  ? `ጥያቄ ${idx + 1} · እውነት / ሐሰት`
                                  : `Q${idx + 1} · True / False`}
                            </span>
                            {showQuizFeedback && chosen !== undefined && (
                              <span
                                className={
                                  isCorrect
                                    ? 'text-emerald-700'
                                    : 'text-red-600'
                                }
                              >
                                {isCorrect
                                  ? isAm
                                    ? 'ትክክል'
                                    : 'Correct'
                                  : isAm
                                    ? 'እንደገና ይሞክሩ'
                                    : 'Try again'}
                              </span>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                            {isAm ? q.promptAm : q.promptEn}
                          </p>

                          <div className="space-y-1.5">
                            {(isAm ? q.optionsAm : q.optionsEn).map(
                              (optLabel, optIdx) => {
                                const selected = chosen === optIdx;
                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({
                                        ...prev,
                                        [q.id]: optIdx,
                                      }))
                                    }
                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-[#0F172A] text-white border-[#0F172A] font-semibold'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                                    }`}
                                  >
                                    {optLabel}
                                  </button>
                                );
                              },
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasUniform}
                    onChange={(e) => setHasUniform(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-[#F59E0B] focus:ring-[#F59E0B]"
                  />
                  <span className="text-sm text-slate-700">
                    {t.register.hasUniform}
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-[#F59E0B] focus:ring-[#F59E0B]"
                  />
                  <span className="text-sm font-medium text-[#0F172A] leading-relaxed">
                    {t.register.consentText} *
                  </span>
                </label>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? t.register.submittingButton
                    : t.register.submitButton}
                </button>
                {showFamilyForm && (
                  <button
                    type="button"
                    onClick={() => setShowFamilyForm(false)}
                    className="px-4 py-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                  >
                    {isAm ? 'ተመለስ' : 'Back'}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
