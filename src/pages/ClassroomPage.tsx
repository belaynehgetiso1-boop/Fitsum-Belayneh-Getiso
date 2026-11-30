import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BellRing,
  BookOpen,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  Lock,
  Mic,
  Paperclip,
  Play,
  Plus,
  Send,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type {
  AssignmentSubmission,
  ClassRosterStudent,
  ClassroomMaterial,
  ClassroomMaterialType,
  ClassroomNotification,
  PathfinderClassName,
} from '../types/models.ts';
import { ClassManualsAndVideosSection } from '../components/courses/ClassManualsAndVideosSection.tsx';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';

const PATHFINDER_CLASSES: PathfinderClassName[] = [
  'Friend',
  'Companion',
  'Explorer',
  'Ranger',
  'Voyager',
  'Guide',
];

const CLASS_META: Record<
  PathfinderClassName,
  { am: string; hex: string; age: string }
> = {
  Friend: { am: 'ወዳጅ', hex: '#1D4ED8', age: '10' },
  Companion: { am: 'ባልንጀራ', hex: '#DC2626', age: '11' },
  Explorer: { am: 'መርማሪ', hex: '#15803D', age: '12' },
  Ranger: { am: 'ተጓዥ', hex: '#475569', age: '13' },
  Voyager: { am: 'መንገደኛ', hex: '#800020', age: '14' },
  Guide: { am: 'መሪ', hex: '#B45309', age: '15' },
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function getYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname.includes('youtube.com') &&
      parsed.searchParams.get('v')
    ) {
      const vid = parsed.searchParams.get('v')!;
      if (/^[A-Za-z0-9_-]{6,20}$/.test(vid)) {
        return `https://www.youtube-nocookie.com/embed/${vid}`;
      }
    }
    if (parsed.hostname === 'youtu.be') {
      const vid = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (/^[A-Za-z0-9_-]{6,20}$/.test(vid)) {
        return `https://www.youtube-nocookie.com/embed/${vid}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ClassroomPage: React.FC = () => {
  const { locale, navigate } = useRouter();
  const isAm = locale === 'am';
  const {
    user,
    loading: authLoading,
    adminChecked,
    isAdmin,
    isOwner,
    isTeacher,
    teacherClasses,
    registrationStatus,
    assignedClass,
    memberFullName,
    classroomNotifications,
    classroomUnreadCount,
    signInWithGoogle,
    getIdToken,
    refreshClassroomNotifications,
  } = useAuth();

  const accessibleClasses = useMemo<PathfinderClassName[]>(() => {
    if (isAdmin || isOwner) return [...PATHFINDER_CLASSES];
    const set = new Set<PathfinderClassName>();
    for (const c of teacherClasses) {
      if (PATHFINDER_CLASSES.includes(c as PathfinderClassName)) {
        set.add(c as PathfinderClassName);
      }
    }
    if (
      registrationStatus === 'approved' &&
      assignedClass &&
      PATHFINDER_CLASSES.includes(assignedClass as PathfinderClassName)
    ) {
      set.add(assignedClass as PathfinderClassName);
    }
    return Array.from(set);
  }, [isAdmin, isOwner, teacherClasses, registrationStatus, assignedClass]);

  const [selectedClass, setSelectedClass] = useState<PathfinderClassName>('Friend');

  useEffect(() => {
    if (accessibleClasses.length > 0 && !accessibleClasses.includes(selectedClass)) {
      setSelectedClass(accessibleClasses[0]);
    }
  }, [accessibleClasses, selectedClass]);

  // Classroom data state
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [canTeach, setCanTeach] = useState(false);
  const [materials, setMaterials] = useState<ClassroomMaterial[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [roster, setRoster] = useState<ClassRosterStudent[]>([]);

  const [viewTab, setViewTab] = useState<
    'feed' | 'manuals' | 'publish' | 'roster'
  >('feed');
  const [typeFilter, setTypeFilter] = useState<'all' | ClassroomMaterialType>(
    'all',
  );
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [markingAlerts, setMarkingAlerts] = useState(false);
  const [highlightedMaterialId, setHighlightedMaterialId] = useState<
    string | null
  >(null);
  const materialRefs = useRef<Record<string, HTMLElement | null>>({});
  const pendingScrollIdRef = useRef<string | null>(null);
  const autoExpandedAlertsRef = useRef(false);

  // PDF Modal Preview
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
  } | null>(null);

  // Teacher Publish Form State
  const [materialType, setMaterialType] =
    useState<ClassroomMaterialType>('pdf');
  const [titleEn, setTitleEn] = useState('');
  const [titleAm, setTitleAm] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAm, setDescriptionAm] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [publishing, setPublishing] = useState(false);

  // Audio Recorder State
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);

  // Student Assignment Submission Form State
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(
    null,
  );
  const [responseText, setResponseText] = useState('');
  const [subAttachmentUrl, setSubAttachmentUrl] = useState('');
  const [subAttachmentName, setSubAttachmentName] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  // Teacher Grading State
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { status: 'submitted' | 'reviewed' | 'completed'; feedback: string }>
  >({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  const loadClassroomData = useCallback(async () => {
    if (!user || accessibleClasses.length === 0) return;
    setLoadingRoom(true);
    setRoomError(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(
        `/api/classroom/classes/${encodeURIComponent(selectedClass)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setRoomError(data.error || 'Unable to access class portal.');
        setMaterials([]);
        setSubmissions([]);
        setRoster([]);
        setCanTeach(false);
      } else {
        setCanTeach(Boolean(data.canTeach));
        setMaterials(data.materials || []);
        setSubmissions(data.submissions || []);
        setRoster(data.roster || []);
      }
    } catch {
      setRoomError('Network error while loading classroom.');
    } finally {
      setLoadingRoom(false);
    }
  }, [user, accessibleClasses.length, selectedClass, getIdToken]);

  useEffect(() => {
    loadClassroomData();
  }, [loadClassroomData]);

  useEffect(() => {
    if (user) {
      void refreshClassroomNotifications();
    }
  }, [user, refreshClassroomNotifications]);

  useEffect(() => {
    if (classroomUnreadCount > 0 && !autoExpandedAlertsRef.current) {
      autoExpandedAlertsRef.current = true;
      setAlertsOpen(true);
    }
  }, [classroomUnreadCount]);

  useEffect(() => {
    const targetId = pendingScrollIdRef.current;
    if (!targetId || loadingRoom) return;
    const exists = materials.some((m) => m.id === targetId);
    if (!exists) return;
    const node = materialRefs.current[targetId];
    if (node) {
      pendingScrollIdRef.current = null;
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMaterialId(targetId);
      const timer = window.setTimeout(() => {
        setHighlightedMaterialId((prev) => (prev === targetId ? null : prev));
      }, 4000);
      return () => window.clearTimeout(timer);
    }
  }, [materials, loadingRoom, viewTab, typeFilter]);

  const unreadMaterialIds = useMemo(
    () =>
      new Set(
        classroomNotifications.filter((n) => !n.isRead).map((n) => n.materialId),
      ),
    [classroomNotifications],
  );

  const markNotificationsRead = async (payload: {
    materialId?: string;
    targetClass?: PathfinderClassName;
    markAll?: boolean;
  }) => {
    if (!user) return;
    setMarkingAlerts(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/classroom/notifications/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await refreshClassroomNotifications();
      }
    } finally {
      setMarkingAlerts(false);
    }
  };

  const handleOpenNotification = async (alert: ClassroomNotification) => {
    if (!alert.isRead) {
      void markNotificationsRead({ materialId: alert.materialId });
    }
    setViewTab('feed');
    setTypeFilter('all');
    if (alert.targetClass !== selectedClass) {
      pendingScrollIdRef.current = alert.materialId;
      setSelectedClass(alert.targetClass);
    } else {
      const node = materialRefs.current[alert.materialId];
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedMaterialId(alert.materialId);
        window.setTimeout(() => {
          setHighlightedMaterialId((prev) =>
            prev === alert.materialId ? null : prev,
          );
        }, 4000);
      } else {
        pendingScrollIdRef.current = alert.materialId;
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        window.clearInterval(timerIntervalRef.current);
      }
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setRecordError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordError(
        isAm
          ? 'ይህ መሣሪያ ቀጥታ የድምፅ መቅረጫ አይደግፍም፤ እባክዎ የድምፅ ፋይል ይምረጡ።'
          : 'Microphone recording is not supported in this browser. You can upload an audio file instead.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size > 14 * 1024 * 1024) {
          setRecordError('Recording exceeds 14MB limit. Keep voice notes concise.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setMediaUrl(reader.result);
            setFileName(`voice-lesson-${selectedClass.toLowerCase()}.webm`);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          if (s >= 300) {
            stopRecording();
            return s;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setRecordError(
        isAm
          ? 'የማይክሮፎን ፈቃድ አልተሰጠም። እባክዎ ፈቃድ ይስጡ ወይም የድምፅ ፋይል ይምረጡ።'
          : 'Microphone permission was denied. Allow mic access or upload an audio file.',
      );
    }
  };

  const handleTeacherFileSelect = async (
    file: File,
    expected: 'pdf' | 'video' | 'audio',
  ) => {
    setRoomError(null);
    const maxBytes = 14 * 1024 * 1024;
    if (file.size > maxBytes) {
      setRoomError(
        isAm
          ? 'የፋይሉ መጠን ከ14MB መብለጥ የለበትም። ለትላልቅ ቪዲዮዎች የቪዲዮ ሊንክ (URL) ይጠቀሙ።'
          : 'File exceeds 14MB upload limit. For larger videos, paste an HTTPS/YouTube link instead.',
      );
      return;
    }
    if (expected === 'pdf' && file.type !== 'application/pdf') {
      setRoomError('Please select a valid PDF document.');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setMediaUrl(dataUrl);
    setFileName(file.name);
  };

  const handlePublishMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoomError(null);
    setStatusMessage(null);
    setPublishing(true);

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const res = await fetch('/api/classroom/materials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetClass: selectedClass,
          materialType,
          titleEn,
          titleAm: titleAm || titleEn,
          descriptionEn,
          descriptionAm,
          mediaUrl: mediaUrl || null,
          fileName: fileName || null,
          dueDate: materialType === 'assignment' && dueDate ? dueDate : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRoomError(data.error || 'Failed to publish material.');
      } else {
        setTitleEn('');
        setTitleAm('');
        setDescriptionEn('');
        setDescriptionAm('');
        setMediaUrl('');
        setFileName('');
        setDueDate('');
        setStatusMessage(
          isAm
            ? `ለ${CLASS_META[selectedClass].am} ክፍል በተሳካ ሁኔታ ተለጥፏል።`
            : `Published to ${selectedClass} classroom.`,
        );
        setViewTab('feed');
        await loadClassroomData();
        await refreshClassroomNotifications();
      }
    } catch {
      setRoomError('Network error while publishing material.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    setRoomError(null);
    setStatusMessage(null);
    const token = await getIdToken();
    const res = await fetch(`/api/classroom/materials/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setStatusMessage(isAm ? 'ትምህርቱ ተሰርዟል።' : 'Classroom item removed.');
      await loadClassroomData();
      await refreshClassroomNotifications();
    } else {
      const d = await res.json().catch(() => ({}));
      setRoomError(d.error || 'Failed to delete material.');
    }
  };

  const handleStudentSubmit = async (e: React.FormEvent, materialId: string) => {
    e.preventDefault();
    setRoomError(null);
    setStatusMessage(null);
    setSubmittingAssignment(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/classroom/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          materialId,
          responseText,
          attachmentUrl: subAttachmentUrl || null,
          attachmentName: subAttachmentName || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRoomError(data.error || 'Unable to submit assignment.');
      } else {
        setActiveAssignmentId(null);
        setResponseText('');
        setSubAttachmentUrl('');
        setSubAttachmentName('');
        setStatusMessage(
          isAm
            ? 'የቤት ሥራዎ ለክፍል አስተማሪ ተልኳል።'
            : 'Assignment submitted to your class teacher.',
        );
        await loadClassroomData();
      }
    } catch {
      setRoomError('Network error while submitting assignment.');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handleReviewSubmission = async (sub: AssignmentSubmission) => {
    const draft = reviewDrafts[sub.id] || {
      status: sub.status === 'submitted' ? 'reviewed' : sub.status,
      feedback: sub.teacherFeedback || '',
    };
    setSavingReviewId(sub.id);
    setRoomError(null);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/classroom/submissions/${sub.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: draft.status,
          teacherFeedback: draft.feedback,
        }),
      });
      if (res.ok) {
        setStatusMessage(
          isAm ? 'የተማሪው ሥራ ተገምግሟል።' : 'Submission review saved.',
        );
        await loadClassroomData();
      } else {
        const d = await res.json().catch(() => ({}));
        setRoomError(d.error || 'Failed to save review.');
      }
    } finally {
      setSavingReviewId(null);
    }
  };

  const filteredMaterials = useMemo(() => {
    if (typeFilter === 'all') return materials;
    return materials.filter((m) => m.materialType === typeFilter);
  }, [materials, typeFilter]);

  const clsMeta = CLASS_META[selectedClass];

  const materialBadgeLabel = (type: ClassroomMaterialType) => {
    if (type === 'pdf') return isAm ? 'PDF ማስታወሻ' : 'PDF Note';
    if (type === 'video') return isAm ? 'ቪዲዮ' : 'Video Lesson';
    if (type === 'audio') return isAm ? 'የድምፅ ትምህርት' : 'Audio Lesson';
    if (type === 'assignment') return isAm ? 'የቤት ሥራ' : 'Assignment';
    return isAm ? 'ጽሑፍ ማስታወሻ' : 'Class Note';
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[78vh]">
      {/* Header Banner */}
      <section className="bg-[#0F172A] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <GraduationCap className="w-4 h-4" />
              <span>
                {isAm
                  ? 'የጎዳና ፈላጊ ክፍሎች መምህራን እና የተማሪዎች መማሪያ ፖርታል'
                  : 'Pathfinder Class Teachers & Student Classroom Portal'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {isAm
                ? 'የክፍል ትምህርት እና የመምህራን ፖርታል'
                : 'Class Teachers & Study Classroom'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAm
                ? 'የክፍል መምህራን የPDF ማስታወሻዎችን፣ ቪዲዮዎችን፣ የተቀዱ የድምፅ መልእክቶችንና የቤት ሥራዎችን ይለጥፋሉ፤ በክፍሉ የተረጋገጡ ተማሪዎች ደግሞ ትምህርታቸውን ያገኛሉ።'
                : 'Class teachers publish PDF notes, educational videos, live-recorded voice lessons, and assignments—accessible specifically by confirmed students enrolled in that Pathfinder class.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PWAInstallButton variant="navbar" />
            {user && accessibleClasses.length > 0 && (
              <div className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs space-y-1 shrink-0">
                <div className="font-bold text-amber-400">
                  {isOwner
                    ? isAm
                      ? 'ዋናው ባለቤት · ሁሉም ክፍሎች'
                      : 'Primary Owner · All Classes'
                    : isAdmin
                      ? isAm
                        ? 'አስተዳዳሪ · ሁሉም ክፍሎች'
                        : 'Club Admin · All Classes'
                      : isTeacher
                        ? isAm
                          ? 'የተመደቡ የክፍል መምህር'
                          : 'Assigned Class Teacher'
                        : isAm
                          ? 'የተረጋገጠ ተማሪ'
                          : 'Confirmed Class Student'}
                </div>
                <div className="text-slate-300 font-medium">
                  {memberFullName || user.displayName || user.email}
                </div>
                {assignedClass && !canTeach && (
                  <div className="text-slate-400">
                    {isAm ? 'ክፍል፦' : 'Enrolled Class:'} {assignedClass}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {authLoading || (user && !adminChecked) ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {isAm ? 'በመጫን ላይ...' : 'Loading classroom access...'}
            </div>
          ) : !user ? (
            <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
              <Lock className="w-8 h-8 text-[#B45309] mx-auto" />
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {isAm
                    ? 'ወደ ክፍል ፖርታል ለመግባት በGoogle ይግቡ'
                    : 'Sign In to Enter Your Class Portal'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isAm
                    ? 'የተረጋገጡ የጎዳና ፈላጊ ተማሪዎችና የተመደቡ የክፍል መምህራን የPDF ማስታወሻዎችን፣ ቪዲዮዎችን፣ ድምፆችንና የቤት ሥራዎችን ለመጠቀም በGoogle መግባት አለባቸው።'
                    : 'Confirmed Pathfinder students and assigned Class Teachers sign in with Google to view class notes, watch videos, listen to voice recordings, and submit assignments.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-5 py-2.5 text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  {isAm ? 'በGoogle ይግቡ' : 'Sign in with Google'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  {isAm ? 'አዲስ ተማሪ መዝግብ' : 'Register as Member'}
                </button>
              </div>
            </div>
          ) : accessibleClasses.length === 0 ? (
            <div className="max-w-2xl mx-auto bg-white border border-amber-200 rounded-2xl p-8 space-y-5">
              <div className="flex items-start gap-3">
                <Lock className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-[#0F172A]">
                    {registrationStatus === 'pending'
                      ? isAm
                        ? 'ምዝገባዎ የአስተዳዳሪ ማረጋገጫ በመጠባበቅ ላይ ነው'
                        : 'Awaiting Admin / Owner Confirmation'
                      : isAm
                        ? 'የክፍል መዳረሻ ለተረጋገጡ ተማሪዎችና መምህራን ብቻ ነው'
                        : 'Confirmed Class Membership Required'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {registrationStatus === 'pending'
                      ? isAm
                        ? `ለ${assignedClass || 'ጎዳና ፈላጊ'} ክፍል ያቀረቡት ምዝገባ ከአስተዳዳሪዎች ወይም ከባለቤቱ ሲረጋገጥ የክፍል ትምህርቶችና PDF መመሪያዎች በራስ-ሰር ይከፈቱልዎታል።`
                        : `Your registration for ${assignedClass || 'Pathfinder'} Class is pending confirmation by Admins or the Club Owner. Once confirmed, your classroom and official PDF manual unlock immediately.`
                      : isAm
                        ? 'ወደ የክፍል ትምህርት ፖርታል ለመግባት በክለብ ምዝገባ ቅጽ ላይ በአንድ የጎዳና ፈላጊ ክፍል (ወዳጅ እስከ መሪ) ይመዝገቡ ወይም በአስተዳዳሪ እንደ መምህር ይመደቡ።'
                        : 'To enter a Pathfinder classroom, register under your class (Friend through Guide) and receive Admin/Owner confirmation, or ask an Admin to assign you as a Class Teacher.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {registrationStatus !== 'pending' && (
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isAm ? 'ክለቡን ይቀላቀሉ' : 'Complete Registration'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>{isAm ? 'የሕዝብ ኮርሶችን ይመልከቱ' : 'Browse Public Courses'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Class Selector Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {accessibleClasses.length > 1
                        ? isAm
                          ? 'ክፍል ይምረጡ'
                          : 'Select Pathfinder Classroom'
                        : isAm
                          ? 'የተመዘገቡበት ክፍል'
                          : 'Your Assigned Classroom'}
                    </p>
                    <h2 className="text-lg font-extrabold text-[#0F172A] flex items-center gap-2 mt-0.5">
                      <span
                        className="w-3 h-3 rounded-sm inline-block"
                        style={{ backgroundColor: clsMeta.hex }}
                      />
                      <span>
                        {isAm
                          ? `${clsMeta.am} (${selectedClass}) ክፍል`
                          : `${selectedClass} Class (${clsMeta.am})`}
                      </span>
                      <span className="text-xs font-mono-tabular font-semibold text-slate-500">
                        · {isAm ? `ዕድሜ ${clsMeta.age}` : `Age ${clsMeta.age}`}
                      </span>
                    </h2>
                  </div>

                  {/* Workspace Sub-Navigation */}
                  <div className="flex flex-wrap gap-1.5 bg-[#F8FAFC] border border-slate-200 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setViewTab('feed')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                        viewTab === 'feed'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {isAm ? 'ትምህርቶችና የቤት ሥራ' : 'Lessons & Work'} ({materials.length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewTab('manuals')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                        viewTab === 'manuals'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isAm ? 'PDF መመሪያና ቪዲዮ' : 'Class PDF & Videos'}</span>
                    </button>
                    {canTeach && (
                      <>
                        <button
                          type="button"
                          onClick={() => setViewTab('publish')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                            viewTab === 'publish'
                              ? 'bg-[#F59E0B] text-[#0F172A]'
                              : 'text-slate-700 hover:text-[#0F172A]'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {isAm ? 'አዲስ ትምህርት ጫን' : 'Teacher Upload'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewTab('roster')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                            viewTab === 'roster'
                              ? 'bg-[#0F172A] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>
                            {isAm ? 'ተማሪዎችና መልሶች' : 'Roster & Grading'} ({submissions.length})
                          </span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setAlertsOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer border ${
                        classroomUnreadCount > 0
                          ? 'bg-amber-100 text-[#92400E] border-amber-300 hover:bg-amber-200'
                          : alertsOpen
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-slate-700 border-slate-200 hover:text-[#0F172A]'
                      }`}
                    >
                      {classroomUnreadCount > 0 ? (
                        <BellRing className="w-3.5 h-3.5" />
                      ) : (
                        <Bell className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isAm ? 'ማሳወቂያዎች' : 'Alerts'} ({classroomUnreadCount})
                      </span>
                      {alertsOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {accessibleClasses.length > 1 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {accessibleClasses.map((cls) => {
                      const active = cls === selectedClass;
                      const meta = CLASS_META[cls];
                      return (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => setSelectedClass(cls)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-amber-400'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-sm"
                            style={{ backgroundColor: meta.hex }}
                          />
                          <span>{isAm ? `${meta.am} (${cls})` : cls}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {classroomNotifications.length > 0 &&
                (classroomUnreadCount > 0 || alertsOpen) && (
                  <div className="bg-white border border-amber-200 rounded-2xl overflow-hidden">
                    <div className="bg-amber-50/90 border-b border-amber-200 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {classroomUnreadCount > 0 ? (
                          <BellRing className="w-4 h-4 text-[#B45309] shrink-0" />
                        ) : (
                          <Bell className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                            {classroomUnreadCount > 0
                              ? isAm
                                ? `${classroomUnreadCount} ያልተነበቡ የክፍል ማሳወቂያዎች አሉ`
                                : `${classroomUnreadCount} new teacher upload${classroomUnreadCount === 1 ? '' : 's'} awaiting review`
                              : isAm
                                ? 'የቅርብ ጊዜ የክፍል ማሳወቂያዎች'
                                : 'Recent Classroom Alerts'}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {isAm
                              ? 'ወደ ትምህርቱ ወይም የቤት ሥራው ለመሄድ ከታች ያለውን ማሳወቂያ ይጫኑ።'
                              : 'Click any alert below to jump directly to the new assignment or study note.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {classroomUnreadCount > 0 && (
                          <button
                            type="button"
                            disabled={markingAlerts}
                            onClick={() =>
                              void markNotificationsRead({ markAll: true })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              {isAm ? 'ሁሉንም ተነቧል በል' : 'Mark all read'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setAlertsOpen((prev) => !prev)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <span>
                            {alertsOpen
                              ? isAm
                                ? 'ዝርዝር ደብቅ'
                                : 'Hide Alerts'
                              : isAm
                                ? 'ዝርዝር ክፈት'
                                : 'View Alerts'}
                          </span>
                          {alertsOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {alertsOpen && (
                      <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                        {classroomNotifications.map((alert) => {
                          const alertClassMeta = CLASS_META[alert.targetClass];
                          const alertTypeLabel =
                            alert.materialType === 'assignment'
                              ? isAm
                                ? 'አዲስ የቤት ሥራ'
                                : 'New Assignment'
                              : alert.materialType === 'pdf'
                                ? isAm
                                  ? 'አዲስ PDF ማስታወሻ'
                                  : 'New PDF Study Note'
                                : alert.materialType === 'video'
                                  ? isAm
                                    ? 'አዲስ ቪዲዮ'
                                    : 'New Video Lesson'
                                  : alert.materialType === 'audio'
                                    ? isAm
                                      ? 'አዲስ የድምፅ ትምህርት'
                                      : 'New Audio Lesson'
                                    : isAm
                                      ? 'አዲስ የክፍል ማስታወሻ'
                                      : 'New Study Note';

                          return (
                            <div
                              key={alert.materialId}
                              className={`px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                                !alert.isRead ? 'bg-amber-50/40' : 'bg-white'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => void handleOpenNotification(alert)}
                                className="flex-1 text-left space-y-1 cursor-pointer group"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  {!alert.isRead ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-[#92400E] border border-amber-300 text-[11px] font-bold">
                                      <BellRing className="w-3 h-3" />
                                      <span>{isAm ? 'ያልተነበበ' : 'Unread'}</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>{isAm ? 'ተነቧል' : 'Read'}</span>
                                    </span>
                                  )}
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                                    {alertTypeLabel}
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    ·{' '}
                                    {isAm
                                      ? `${alertClassMeta.am} (${alert.targetClass})`
                                      : `${alert.targetClass} Class`}
                                  </span>
                                </div>
                                <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#B45309] transition-colors">
                                  {isAm ? alert.titleAm : alert.titleEn}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {isAm ? 'በ' : 'Posted by'} {alert.authorName} ·{' '}
                                  {new Date(alert.createdAt).toLocaleString()}
                                </div>
                              </button>

                              <div className="flex items-center gap-2 shrink-0">
                                {!alert.isRead && (
                                  <button
                                    type="button"
                                    disabled={markingAlerts}
                                    onClick={() =>
                                      void markNotificationsRead({
                                        materialId: alert.materialId,
                                      })
                                    }
                                    className="px-2.5 py-1.5 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 cursor-pointer"
                                  >
                                    {isAm ? 'ተነቧል በል' : 'Mark read'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOpenNotification(alert)
                                  }
                                  className="px-3 py-1.5 text-[11px] font-bold bg-[#F59E0B] text-[#0F172A] rounded-md hover:bg-amber-400 cursor-pointer"
                                >
                                  {isAm ? 'ክፈት' : 'Open'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

              {roomError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
                  {roomError}
                </div>
              )}
              {statusMessage && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800">
                  {statusMessage}
                </div>
              )}

              {/* TAB 1: LESSONS, RECORDINGS, VIDEOS & ASSIGNMENTS FEED */}
              {viewTab === 'feed' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-lg">
                      {(
                        [
                          { id: 'all', label: isAm ? 'ሁሉም' : 'All Items' },
                          { id: 'pdf', label: isAm ? 'PDF ማስታወሻ' : 'PDF Notes' },
                          { id: 'video', label: isAm ? 'ቪዲዮ' : 'Videos' },
                          { id: 'audio', label: isAm ? 'ድምፅ' : 'Audio Notes' },
                          { id: 'assignment', label: isAm ? 'የቤት ሥራ' : 'Assignments' },
                          { id: 'note', label: isAm ? 'ማስታወሻ' : 'Text Notes' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setTypeFilter(f.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                            typeFilter === f.id
                              ? 'bg-[#0F172A] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {canTeach && (
                      <button
                        type="button"
                        onClick={() => setViewTab('publish')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>
                          {isAm
                            ? 'PDF፣ ቪዲዮ፣ ድምፅ ወይም የቤት ሥራ ጫን'
                            : 'Post Note / Video / Audio / Assignment'}
                        </span>
                      </button>
                    )}
                  </div>

                  {loadingRoom ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                      {isAm ? 'የክፍል ትምህርቶች በመጫን ላይ...' : 'Loading class materials...'}
                    </div>
                  ) : filteredMaterials.length === 0 ? (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3">
                      <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {isAm
                          ? `ለ${clsMeta.am} ክፍል እስካሁን የተለጠፈ ትምህርት የለም።`
                          : `No classroom items posted in ${selectedClass} yet.`}
                      </p>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        {canTeach
                          ? isAm
                            ? 'የPDF ማስታወሻ፣ ቪዲዮ፣ የድምፅ መልእክት ወይም የቤት ሥራ ለመጫን «አዲስ ትምህርት ጫን» የሚለውን ይጫኑ።'
                            : 'Use "Teacher Upload" to share PDF notes, video lessons, recorded voice notes, or class assignments.'
                          : isAm
                            ? 'እስከዚያ ድረስ ከላይ «PDF መመሪያና ቪዲዮ» ትር ላይ የክፍሉን መጽሐፍና ቪዲዮዎች ማየት ይችላሉ።'
                            : 'Meanwhile, switch to "Class PDF & Videos" above to access your official manual and video lessons.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {filteredMaterials.map((item) => {
                        const ytEmbed =
                          item.materialType === 'video' && item.mediaUrl
                            ? getYouTubeEmbedUrl(item.mediaUrl)
                            : null;
                        const mySubs = submissions.filter(
                          (s) => s.materialId === item.id,
                        );
                        const latestMySub = mySubs[0] || null;

                        const isUnreadAlert = unreadMaterialIds.has(item.id);
                        const isHighlighted = highlightedMaterialId === item.id;

                        return (
                          <article
                            key={item.id}
                            ref={(el) => {
                              materialRefs.current[item.id] = el;
                            }}
                            className={`bg-white rounded-2xl p-6 flex flex-col justify-between gap-4 transition-all ${
                              isHighlighted
                                ? 'border-2 border-[#F59E0B] ring-2 ring-amber-200 bg-amber-50/20'
                                : 'border border-slate-200'
                            }`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                <div className="space-y-1">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] flex flex-wrap items-center gap-1.5">
                                    {item.materialType === 'pdf' && (
                                      <FileText className="w-3.5 h-3.5" />
                                    )}
                                    {item.materialType === 'video' && (
                                      <Video className="w-3.5 h-3.5" />
                                    )}
                                    {item.materialType === 'audio' && (
                                      <Volume2 className="w-3.5 h-3.5" />
                                    )}
                                    {item.materialType === 'assignment' && (
                                      <ClipboardList className="w-3.5 h-3.5" />
                                    )}
                                    {item.materialType === 'note' && (
                                      <BookOpen className="w-3.5 h-3.5" />
                                    )}
                                    <span>
                                      {materialBadgeLabel(item.materialType)} ·{' '}
                                      {item.authorName}
                                    </span>
                                    {isUnreadAlert && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void markNotificationsRead({
                                            materialId: item.id,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-[#92400E] border border-amber-300 text-[10px] font-bold normal-case tracking-normal hover:bg-amber-200 cursor-pointer"
                                        title={
                                          isAm
                                            ? 'ተነቧል ለማለት ይጫኑ'
                                            : 'Click to mark as read'
                                        }
                                      >
                                        <BellRing className="w-3 h-3" />
                                        <span>
                                          {isAm ? 'አዲስ · ተነቧል በል' : 'New · Mark read'}
                                        </span>
                                      </button>
                                    )}
                                  </div>
                                  <h3 className="text-lg font-bold text-[#0F172A] leading-snug">
                                    {isAm ? item.titleAm : item.titleEn}
                                  </h3>
                                </div>

                                {canTeach && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMaterial(item.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                                    aria-label="Delete item"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>

                              {(item.descriptionEn || item.descriptionAm) && (
                                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                                  {isAm
                                    ? item.descriptionAm || item.descriptionEn
                                    : item.descriptionEn || item.descriptionAm}
                                </p>
                              )}

                              {item.dueDate && (
                                <div className="text-xs font-mono-tabular font-semibold text-[#DC2626] flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>
                                    {isAm ? 'መመለሻ ቀን፦' : 'Due Date:'}{' '}
                                    {new Date(item.dueDate).toLocaleDateString()}
                                  </span>
                                </div>
                              )}

                              {/* Render Attached Media */}
                              {item.materialType === 'pdf' && item.mediaUrl && (
                                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-medium text-slate-700 truncate max-w-[220px]">
                                    {item.fileName || 'Lesson-Notes.pdf'}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewDoc({
                                          title: isAm
                                            ? item.titleAm
                                            : item.titleEn,
                                          url: item.mediaUrl!,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>{isAm ? 'ክፈት' : 'View'}</span>
                                    </button>
                                    <a
                                      href={item.mediaUrl}
                                      download={
                                        item.fileName ||
                                        `${selectedClass}-notes.pdf`
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg"
                                    >
                                      <Download className="w-3.5 h-3.5 text-amber-400" />
                                      <span>{isAm ? 'አውርድ' : 'Download'}</span>
                                    </a>
                                  </div>
                                </div>
                              )}

                              {item.materialType === 'audio' && item.mediaUrl && (
                                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-2">
                                  <audio
                                    controls
                                    preload="metadata"
                                    src={item.mediaUrl}
                                    className="w-full"
                                  />
                                </div>
                              )}

                              {item.materialType === 'video' && item.mediaUrl && (
                                <div className="space-y-2">
                                  {ytEmbed ? (
                                    <iframe
                                      title={item.titleEn}
                                      src={ytEmbed}
                                      className="w-full aspect-video rounded-xl border border-slate-200"
                                      allowFullScreen
                                    />
                                  ) : item.mediaUrl.startsWith('data:video/') ||
                                    item.mediaUrl.startsWith('/assets/') ||
                                    /\.(mp4|webm|ogg)(\?|$)/i.test(
                                      item.mediaUrl,
                                    ) ? (
                                    <video
                                      controls
                                      preload="metadata"
                                      src={item.mediaUrl}
                                      className="w-full rounded-xl border border-slate-200 bg-black max-h-64"
                                    />
                                  ) : null}
                                  <a
                                    href={item.mediaUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-[#B45309]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>
                                      {isAm ? 'ቪዲዮውን በአዲስ መስኮት ክፈት' : 'Open Video Link'}
                                    </span>
                                  </a>
                                </div>
                              )}
                            </div>

                            {/* Assignment Footer: Student Submission OR Teacher Summary */}
                            {item.materialType === 'assignment' && (
                              <div className="pt-3 border-t border-slate-100 space-y-3">
                                {item.mediaUrl && (
                                  <a
                                    href={item.mediaUrl}
                                    download={
                                      item.fileName || 'assignment-attachment'
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:underline"
                                  >
                                    <Paperclip className="w-3.5 h-3.5" />
                                    <span>
                                      {item.fileName ||
                                        (isAm
                                          ? 'የተያያዘ ፋይል አውርድ'
                                          : 'Download Assignment Attachment')}
                                    </span>
                                  </a>
                                )}

                                {!canTeach && (
                                  <>
                                    {latestMySub && (
                                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between font-bold text-emerald-900">
                                          <span className="inline-flex items-center gap-1">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            {isAm ? 'መልስዎ ተልኳል' : 'Your Submission'}
                                          </span>
                                          <span className="uppercase font-mono-tabular">
                                            {latestMySub.status}
                                          </span>
                                        </div>
                                        <p className="text-slate-700 whitespace-pre-line">
                                          {latestMySub.responseText}
                                        </p>
                                        {latestMySub.teacherFeedback && (
                                          <div className="pt-1.5 border-t border-emerald-200 text-slate-800">
                                            <strong>
                                              {isAm ? 'የመምህር አስተያየት፦' : 'Teacher Feedback:'}
                                            </strong>{' '}
                                            {latestMySub.teacherFeedback}
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {activeAssignmentId === item.id ? (
                                      <form
                                        onSubmit={(e) =>
                                          handleStudentSubmit(e, item.id)
                                        }
                                        className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3"
                                      >
                                        <textarea
                                          required
                                          rows={3}
                                          value={responseText}
                                          onChange={(e) =>
                                            setResponseText(e.target.value)
                                          }
                                          placeholder={
                                            isAm
                                              ? 'የቤት ሥራ መልስዎን እዚህ ይጻፉ...'
                                              : 'Write your assignment response here...'
                                          }
                                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                                        />
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                                            <Upload className="w-3.5 h-3.5 text-[#B45309]" />
                                            <span>
                                              {subAttachmentName ||
                                                (isAm
                                                  ? 'ፋይል / ፎቶ / ድምፅ አያይዝ (አማራጭ)'
                                                  : 'Attach PDF / Image / Audio (optional)')}
                                            </span>
                                            <input
                                              type="file"
                                              accept=".pdf,image/*,audio/*"
                                              className="hidden"
                                              onChange={async (e) => {
                                                const f = e.target.files?.[0];
                                                if (!f) return;
                                                if (f.size > 10 * 1024 * 1024) {
                                                  setRoomError(
                                                    'Attachment must be under 10MB.',
                                                  );
                                                  return;
                                                }
                                                const dataUrl =
                                                  await fileToDataUrl(f);
                                                setSubAttachmentUrl(dataUrl);
                                                setSubAttachmentName(f.name);
                                              }}
                                            />
                                          </label>
                                          <div className="flex items-center gap-2">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setActiveAssignmentId(null)
                                              }
                                              className="px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                                            >
                                              {isAm ? 'ተው' : 'Cancel'}
                                            </button>
                                            <button
                                              type="submit"
                                              disabled={submittingAssignment}
                                              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                                            >
                                              <Send className="w-3.5 h-3.5 text-amber-400" />
                                              <span>
                                                {submittingAssignment
                                                  ? isAm
                                                    ? 'በመላክ ላይ...'
                                                    : 'Sending...'
                                                  : isAm
                                                    ? 'ላክ'
                                                    : 'Submit Work'}
                                              </span>
                                            </button>
                                          </div>
                                        </div>
                                      </form>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveAssignmentId(item.id);
                                          setResponseText('');
                                          setSubAttachmentUrl('');
                                          setSubAttachmentName('');
                                        }}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                                      >
                                        <Send className="w-3.5 h-3.5 text-amber-400" />
                                        <span>
                                          {latestMySub
                                            ? isAm
                                              ? 'ተጨማሪ መልስ ላክ'
                                              : 'Submit Updated Answer'
                                            : isAm
                                              ? 'መልስ ላክ'
                                              : 'Submit Assignment'}
                                        </span>
                                      </button>
                                    )}
                                  </>
                                )}

                                {canTeach && (
                                  <button
                                    type="button"
                                    onClick={() => setViewTab('roster')}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:underline cursor-pointer"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    <span>
                                      {isAm
                                        ? `የተማሪ መልሶችን ገምግም (${mySubs.length})`
                                        : `Review Student Submissions (${mySubs.length})`}
                                    </span>
                                  </button>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: OFFICIAL CLASS PDF MANUAL & CLASS VIDEOS */}
              {viewTab === 'manuals' && (
                <ClassManualsAndVideosSection
                  lang={locale}
                  defaultClassId={selectedClass.toLowerCase()}
                />
              )}

              {/* TAB 3: TEACHER AUTHORING STUDIO */}
              {viewTab === 'publish' && canTeach && (
                <form
                  onSubmit={handlePublishMaterial}
                  className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
                >
                  <div className="border-b border-slate-100 pb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                      {isAm
                        ? `የ${clsMeta.am} (${selectedClass}) መምህር ፖርታል`
                        : `${selectedClass} Teacher Authoring Studio`}
                    </p>
                    <h2 className="text-xl font-bold text-[#0F172A] mt-1">
                      {isAm
                        ? 'የPDF ማስታወሻ፣ ቪዲዮ፣ የድምፅ ቅጂ ወይም የቤት ሥራ ይጫኑ'
                        : 'Upload PDF Notes, Videos, Voice Recordings & Assignments'}
                    </h2>
                  </div>

                  {/* Material Type Selector */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {(
                      [
                        {
                          id: 'pdf',
                          icon: FileText,
                          label: isAm ? 'PDF ማስታወሻ' : 'PDF Notes',
                        },
                        {
                          id: 'video',
                          icon: Video,
                          label: isAm ? 'ቪዲዮ ትምህርት' : 'Video Lesson',
                        },
                        {
                          id: 'audio',
                          icon: Mic,
                          label: isAm ? 'ድምፅ ቅዳ / ጫን' : 'Record Sound',
                        },
                        {
                          id: 'assignment',
                          icon: ClipboardList,
                          label: isAm ? 'የቤት ሥራ' : 'Assignment',
                        },
                        {
                          id: 'note',
                          icon: BookOpen,
                          label: isAm ? 'ጽሑፍ ማስታወሻ' : 'Written Note',
                        },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = materialType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (isRecording) stopRecording();
                            setMaterialType(opt.id);
                            setMediaUrl('');
                            setFileName('');
                            setRecordError(null);
                          }}
                          className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-amber-400'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 ${
                              active ? 'text-amber-400' : 'text-[#B45309]'
                            }`}
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        {isAm ? 'ርዕስ (English) *' : 'Title (English) *'}
                      </span>
                      <input
                        type="text"
                        required
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        placeholder={`e.g. ${selectedClass} Class Knots & Scripture Review`}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        {isAm ? 'ርዕስ (አማርኛ)' : 'Title (Amharic)'}
                      </span>
                      <input
                        type="text"
                        value={titleAm}
                        onChange={(e) => setTitleAm(e.target.value)}
                        placeholder="ለምሳሌ የገመድ ቋጠሮ እና የቃል ጥናት ማስታወሻ"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        {isAm
                          ? 'ዝርዝር ማብራሪያ / መመሪያ (English)'
                          : 'Notes / Instructions (English)'}
                      </span>
                      <textarea
                        rows={4}
                        value={descriptionEn}
                        onChange={(e) => setDescriptionEn(e.target.value)}
                        placeholder="Lesson outline, study instructions, or assignment questions..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        {isAm
                          ? 'ዝርዝር ማብራሪያ / መመሪያ (አማርኛ)'
                          : 'Notes / Instructions (Amharic)'}
                      </span>
                      <textarea
                        rows={4}
                        value={descriptionAm}
                        onChange={(e) => setDescriptionAm(e.target.value)}
                        placeholder="ለተማሪዎች የሚተላለፍ ማብራሪያ ወይም የቤት ሥራ መመሪያ..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </label>
                  </div>

                  {/* Type-Specific Media Controls */}
                  {materialType === 'pdf' && (
                    <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-3">
                      <p className="text-xs font-bold text-[#0F172A]">
                        {isAm
                          ? 'የPDF ማስታወሻ ፋይል ይምረጡ (እስከ 14MB) ወይም ሊንክ ያስገቡ'
                          : 'Upload PDF Notes File (up to 14MB) or Paste PDF URL'}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg cursor-pointer hover:bg-slate-800 shrink-0">
                          <Upload className="w-4 h-4 text-amber-400" />
                          <span>
                            {fileName ||
                              (isAm ? 'PDF ፋይል ምረጥ' : 'Choose PDF File')}
                          </span>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleTeacherFileSelect(f, 'pdf');
                            }}
                          />
                        </label>
                        <input
                          type="url"
                          value={
                            mediaUrl.startsWith('data:') ? '' : mediaUrl
                          }
                          onChange={(e) => {
                            setMediaUrl(e.target.value);
                            setFileName('External-PDF-Link.pdf');
                          }}
                          placeholder="https://... (optional external PDF URL)"
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {materialType === 'video' && (
                    <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-3">
                      <p className="text-xs font-bold text-[#0F172A]">
                        {isAm
                          ? 'ቪዲዮ ይጫኑ (.mp4/.webm እስከ 14MB) ወይም የYouTube/ቪዲዮ ሊንክ ያስገቡ'
                          : 'Upload Video Clip (.mp4/.webm up to 14MB) or Paste YouTube / Video URL'}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg cursor-pointer hover:bg-slate-800 shrink-0">
                          <Upload className="w-4 h-4 text-amber-400" />
                          <span>
                            {fileName ||
                              (isAm ? 'ቪዲዮ ፋይል ምረጥ' : 'Upload Video File')}
                          </span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/ogg"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleTeacherFileSelect(f, 'video');
                            }}
                          />
                        </label>
                        <input
                          type="url"
                          value={
                            mediaUrl.startsWith('data:') ? '' : mediaUrl
                          }
                          onChange={(e) => {
                            setMediaUrl(e.target.value);
                            setFileName('');
                          }}
                          placeholder="https://youtube.com/watch?v=... or https://.../lesson.mp4"
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {materialType === 'audio' && (
                    <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#0F172A]">
                            {isAm
                              ? 'በቀጥታ የድምፅ መልእክት ይቅረጹ ወይም የድምፅ ፋይል ይጫኑ'
                              : 'Record Voice Lesson Live or Upload Audio File'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {isAm
                              ? 'ለመዝሙር ልምምድ፣ ለመጽሐፍ ቅዱስ ጥናት ማብራሪያና ለጥያቄዎች (እስከ 5 ደቂቃ)'
                              : 'Great for Amharic/English verbal instructions, song practice, or devotionals (up to 5 min).'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!isRecording ? (
                            <button
                              type="button"
                              onClick={startRecording}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#DC2626] text-white rounded-lg hover:bg-red-700 cursor-pointer"
                            >
                              <Mic className="w-4 h-4" />
                              <span>
                                {mediaUrl
                                  ? isAm
                                    ? 'እንደገና ቅረጽ'
                                    : 'Re-record'
                                  : isAm
                                    ? 'ድምፅ መቅረጽ ጀምር'
                                    : 'Start Recording'}
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={stopRecording}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg cursor-pointer"
                            >
                              <Square className="w-3.5 h-3.5 text-red-400 fill-red-400" />
                              <span>
                                {isAm ? 'መቅረጽ አቁም' : 'Stop Recording'} ·{' '}
                                {formatTimer(recordSeconds)}
                              </span>
                            </button>
                          )}
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-700 rounded-lg cursor-pointer hover:bg-slate-50">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isAm ? 'ፋይል ጫን' : 'Upload Audio'}</span>
                            <input
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleTeacherFileSelect(f, 'audio');
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      {recordError && (
                        <p className="text-xs text-red-600 font-medium">
                          {recordError}
                        </p>
                      )}

                      {mediaUrl && !isRecording && (
                        <div className="bg-white border border-emerald-200 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                            <span className="inline-flex items-center gap-1.5">
                              <Play className="w-3.5 h-3.5" />
                              {isAm ? 'የተቀዳው ድምፅ ዝግጁ ነው' : 'Recorded Audio Ready'} ({fileName})
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setMediaUrl('');
                                setFileName('');
                              }}
                              className="text-red-600 hover:underline cursor-pointer"
                            >
                              {isAm ? 'አጥፋ' : 'Clear'}
                            </button>
                          </div>
                          <audio controls src={mediaUrl} className="w-full" />
                        </div>
                      )}
                    </div>
                  )}

                  {materialType === 'assignment' && (
                    <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-700">
                          {isAm ? 'መመለሻ ቀን (አማራጭ)' : 'Due Date (Optional)'}
                        </span>
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                      </label>
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-700 block">
                          {isAm
                            ? 'ተጨማሪ የጥያቄ ፋይል (አማራጭ)'
                            : 'Optional Worksheet / Link'}
                        </span>
                        <div className="flex gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg cursor-pointer shrink-0">
                            <Paperclip className="w-3.5 h-3.5 text-amber-400" />
                            <span>{fileName || (isAm ? 'PDF ጫን' : 'Attach PDF')}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleTeacherFileSelect(f, 'pdf');
                              }}
                            />
                          </label>
                          <input
                            type="url"
                            value={
                              mediaUrl.startsWith('data:') ? '' : mediaUrl
                            }
                            onChange={(e) => setMediaUrl(e.target.value)}
                            placeholder="https://... (optional)"
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setViewTab('feed')}
                      className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                    >
                      {isAm ? 'ተመለስ' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={publishing || isRecording}
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {publishing
                          ? isAm
                            ? 'በመጫን ላይ...'
                            : 'Publishing...'
                          : isAm
                            ? `ለ${clsMeta.am} ክፍል ልቀቅ`
                            : `Publish to ${selectedClass}`}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 4: CLASS STUDENT ROSTER & ASSIGNMENT GRADING (TEACHERS / ADMINS ONLY) */}
              {viewTab === 'roster' && canTeach && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {isAm
                          ? `የ${clsMeta.am} ክፍል የተረጋገጡ ተማሪዎች`
                          : `Confirmed ${selectedClass} Students`}
                      </h2>
                      <span className="text-xs font-mono-tabular font-bold text-[#B45309]">
                        {roster.length}
                      </span>
                    </div>
                    {roster.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {isAm
                          ? 'በዚህ ክፍል የተረጋገጠ ተማሪ እስካሁን የለም።'
                          : `No confirmed students registered under ${selectedClass} yet.`}
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {roster.map((st) => (
                          <li
                            key={st.id}
                            className="py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="font-bold text-[#0F172A]">
                                {st.fullName}
                              </div>
                              <div className="text-slate-500 font-mono-tabular">
                                {st.email || (isAm ? 'ኢሜይል የለም' : 'No email linked')}
                              </div>
                            </div>
                            <span className="font-mono-tabular text-slate-600">
                              {isAm ? 'ዕድሜ' : 'Age'} {st.age}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {isAm
                          ? 'የተማሪዎች የቤት ሥራ መልሶች'
                          : 'Student Assignment Submissions'}
                      </h2>
                      <span className="text-xs font-mono-tabular font-bold text-[#B45309]">
                        {submissions.length}
                      </span>
                    </div>

                    {submissions.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {isAm
                          ? 'እስካሁን የተላከ የቤት ሥራ የለም።'
                          : 'No assignment submissions received for this class yet.'}
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {submissions.map((sub) => {
                          const parentAssign = materials.find(
                            (m) => m.id === sub.materialId,
                          );
                          const draft = reviewDrafts[sub.id] || {
                            status: sub.status,
                            feedback: sub.teacherFeedback || '',
                          };
                          return (
                            <div
                              key={sub.id}
                              className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold text-[#B45309]">
                                    {parentAssign
                                      ? isAm
                                        ? parentAssign.titleAm
                                        : parentAssign.titleEn
                                      : 'Assignment'}
                                  </div>
                                  <div className="text-sm font-bold text-[#0F172A]">
                                    {sub.studentName}{' '}
                                    <span className="text-xs font-normal font-mono-tabular text-slate-500">
                                      ({sub.studentEmail})
                                    </span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-mono-tabular uppercase font-bold text-slate-600">
                                  {sub.status}
                                </span>
                              </div>

                              <p className="text-xs sm:text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-3 whitespace-pre-line">
                                {sub.responseText}
                              </p>

                              {sub.attachmentUrl && (
                                <a
                                  href={sub.attachmentUrl}
                                  download={sub.attachmentName || 'submission'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-[#B45309]"
                                >
                                  <Paperclip className="w-3.5 h-3.5" />
                                  <span>
                                    {sub.attachmentName || 'View Attachment'}
                                  </span>
                                </a>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-200">
                                <select
                                  value={draft.status}
                                  onChange={(e) =>
                                    setReviewDrafts((prev) => ({
                                      ...prev,
                                      [sub.id]: {
                                        ...draft,
                                        status: e.target.value as
                                          | 'submitted'
                                          | 'reviewed'
                                          | 'completed',
                                      },
                                    }))
                                  }
                                  className="sm:col-span-3 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                                >
                                  <option value="submitted">Submitted</option>
                                  <option value="reviewed">Reviewed</option>
                                  <option value="completed">Completed</option>
                                </select>
                                <input
                                  type="text"
                                  value={draft.feedback}
                                  onChange={(e) =>
                                    setReviewDrafts((prev) => ({
                                      ...prev,
                                      [sub.id]: {
                                        ...draft,
                                        feedback: e.target.value,
                                      },
                                    }))
                                  }
                                  placeholder={
                                    isAm
                                      ? 'ለተማሪው አስተያየት ይጻፉ...'
                                      : 'Write feedback for student...'
                                  }
                                  className="sm:col-span-6 rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                />
                                <button
                                  type="button"
                                  disabled={savingReviewId === sub.id}
                                  onClick={() => handleReviewSubmission(sub)}
                                  className="sm:col-span-3 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                                >
                                  {savingReviewId === sub.id
                                    ? 'Saving...'
                                    : isAm
                                      ? 'አስቀምጥ'
                                      : 'Save Review'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* PDF Viewer Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
            <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm sm:text-base font-bold truncate">
                  {previewDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe
              title={previewDoc.title}
              src={previewDoc.url}
              className="w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
