import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import type { ClassroomNotification } from '../types/models.ts';

interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isTeacher: boolean;
  teacherClasses: string[];
  adminChecked: boolean;
  hasJoined: boolean;
  registrationStatus: string | null;
  assignedClass: string | null;
  memberFullName: string | null;
  classroomNotifications: ClassroomNotification[];
  classroomUnreadCount: number;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshMemberStatus: () => Promise<void>;
  refreshClassroomNotifications: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isTeacher, setIsTeacher] = useState(false);
  const [teacherClasses, setTeacherClasses] = useState<string[]>([]);
  const [adminChecked, setAdminChecked] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(
    null,
  );
  const [assignedClass, setAssignedClass] = useState<string | null>(null);
  const [memberFullName, setMemberFullName] = useState<string | null>(null);
  const [classroomNotifications, setClassroomNotifications] = useState<
    ClassroomNotification[]
  >([]);
  const [classroomUnreadCount, setClassroomUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fetchClassroomNotifications = useCallback(
    async (targetUser: User | null) => {
      if (!targetUser) {
        setClassroomNotifications([]);
        setClassroomUnreadCount(0);
        return;
      }
      try {
        const token = await targetUser.getIdToken();
        const res = await fetch('/api/classroom/notifications', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setClassroomNotifications(
            Array.isArray(data.notifications) ? data.notifications : [],
          );
          setClassroomUnreadCount(
            typeof data.unreadCount === 'number' ? data.unreadCount : 0,
          );
        }
      } catch {
        // Non-fatal background refresh error
      }
    },
    [],
  );

  const fetchAccountSession = useCallback(
    async (targetUser: User | null) => {
      if (!targetUser) {
        setIsAdmin(false);
        setIsOwner(false);
        setIsTeacher(false);
        setTeacherClasses([]);
        setHasJoined(false);
        setRegistrationStatus(null);
        setAssignedClass(null);
        setMemberFullName(null);
        setClassroomNotifications([]);
        setClassroomUnreadCount(0);
        return;
      }

      try {
        const token = await targetUser.getIdToken();
        const res = await fetch('/api/admin/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setIsAdmin(Boolean(data.isAdmin));
          setIsOwner(Boolean(data.isOwner));
          setIsTeacher(Boolean(data.isTeacher));
          setTeacherClasses(
            Array.isArray(data.teacherClasses) ? data.teacherClasses : [],
          );
          setHasJoined(Boolean(data.hasJoined));
          setRegistrationStatus(data.registrationStatus || null);
          setAssignedClass(data.assignedClass || null);
          setMemberFullName(data.memberFullName || null);
          await fetchClassroomNotifications(targetUser);
        } else {
          setIsAdmin(false);
          setIsOwner(false);
          setIsTeacher(false);
          setTeacherClasses([]);
          setHasJoined(false);
          setRegistrationStatus(null);
          setAssignedClass(null);
          setMemberFullName(null);
          setClassroomNotifications([]);
          setClassroomUnreadCount(0);
        }
      } catch (err) {
        console.error('Failed to verify session status:', err);
        setIsAdmin(false);
        setIsOwner(false);
        setIsTeacher(false);
        setTeacherClasses([]);
        setHasJoined(false);
        setRegistrationStatus(null);
        setAssignedClass(null);
        setMemberFullName(null);
        setClassroomNotifications([]);
        setClassroomUnreadCount(0);
      }
    },
    [fetchClassroomNotifications],
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setError(null);
      if (!nextUser) {
        await fetchAccountSession(null);
        setAdminChecked(true);
        setLoading(false);
        return;
      }

      await fetchAccountSession(nextUser);
      setAdminChecked(true);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchAccountSession]);

  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      void fetchClassroomNotifications(auth.currentUser);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [user, fetchClassroomNotifications]);

  const refreshMemberStatus = async () => {
    await fetchAccountSession(auth.currentUser);
  };

  const refreshClassroomNotifications = useCallback(async () => {
    await fetchClassroomNotifications(auth.currentUser);
  }, [fetchClassroomNotifications]);

  const signInWithGoogle = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setError(
          'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.',
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in was cancelled before completing.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'This domain is not yet authorized in Firebase Authentication settings.',
        );
      } else {
        const msg =
          err instanceof Error ? err.message : 'Unable to sign in with Google.';
        setError(msg);
      }
    }
  };

  const logout = async () => {
    setError(null);
    await signOut(auth);
    setIsAdmin(false);
    setIsOwner(false);
    setIsTeacher(false);
    setTeacherClasses([]);
    setHasJoined(false);
    setRegistrationStatus(null);
    setAssignedClass(null);
    setMemberFullName(null);
    setClassroomNotifications([]);
    setClassroomUnreadCount(0);
  };

  const getIdToken = async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isOwner,
        isTeacher,
        teacherClasses,
        adminChecked,
        hasJoined,
        registrationStatus,
        assignedClass,
        memberFullName,
        classroomNotifications,
        classroomUnreadCount,
        error,
        signInWithGoogle,
        logout,
        getIdToken,
        refreshMemberStatus,
        refreshClassroomNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
