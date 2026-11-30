import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Lock,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { hasApprovedMemberPermission } from '../../lib/permissions.ts';
import type { MediaComment } from '../../types/models.ts';

interface CommentsSectionProps {
  targetType: 'gallery' | 'club';
  targetId: string;
  compact?: boolean;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  targetType,
  targetId,
  compact = false,
}) => {
  const { locale } = useRouter();
  const isAm = locale === 'am';
  const {
    user,
    registrationStatus,
    isAdmin,
    isOwner,
    isTeacher,
    getIdToken,
    signInWithGoogle,
  } = useAuth();

  const canWriteComments = hasApprovedMemberPermission({
    user,
    isOwner,
    isAdmin,
    isTeacher,
    registrationStatus,
  });

  const [comments, setComments] = useState<MediaComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBody, setNewBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(
        `/api/comments?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`,
        { headers },
      );
      if (!res.ok) {
        throw new Error('Unable to load comments.');
      }
      const data = await res.json();
      setComments(Array.isArray(data.comments) ? data.comments : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load comments.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, targetId, targetType, user]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteComments) return;
    const trimmed = newBody.trim();
    if (trimmed.length < 2) {
      setError(
        isAm ? 'እባክዎ ቢያንስ 2 ፊደላት ያለው አስተያየት ይጻፉ።' : 'Please write at least 2 characters.',
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Sign in required.');
      }
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetType,
          targetId,
          body: trimmed,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit comment.');
      }
      setNewBody('');
      if (data.comment) {
        setComments((prev) => [data.comment as MediaComment, ...prev]);
      } else {
        await loadComments();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit comment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editBody.trim();
    if (trimmed.length < 2) return;
    setSavingEdit(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const res = await fetch(`/api/comments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to update comment.');
      }
      setEditingId(null);
      setEditBody('');
      if (data.comment) {
        setComments((prev) =>
          prev.map((c) => (c.id === id ? (data.comment as MediaComment) : c)),
        );
      } else {
        await loadComments();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update comment.',
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const res = await fetch(`/api/comments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Unable to delete comment.');
      }
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete comment.',
      );
    }
  };

  return (
    <div
      className={`${
        compact
          ? 'border-t border-slate-200 pt-4 mt-3 space-y-3'
          : 'bg-white border border-slate-200 rounded-2xl p-6 space-y-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-[#0F172A] inline-flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#B45309]" />
          <span>
            {isAm ? 'የአባላት አስተያየቶች' : 'Community Comments'} ({comments.length})
          </span>
        </h3>
        <span className="text-[11px] font-medium text-slate-500">
          {isAm ? 'ማንበብ ለሁሉም ክፍት ነው' : 'Public Read · Approved Members Post'}
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Composer: Approved members & Owner only */}
      {canWriteComments ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            rows={compact ? 2 : 3}
            maxLength={1000}
            placeholder={
              isAm
                ? 'በአስተዳዳሪ የተረጋገጡ አባላት አስተያየት መጻፍ ይችላሉ...'
                : 'Share an encouraging note or comment...'
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B] text-[#0F172A]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || newBody.trim().length < 2}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>
                {submitting
                  ? isAm
                    ? 'በመላክ ላይ...'
                    : 'Posting...'
                  : isAm
                    ? 'አስተያየት ላክ'
                    : 'Post Comment'}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
            <span>
              {!user
                ? isAm
                  ? 'ሁሉንም አስተያየቶች ማንበብ ይችላሉ። አስተያየት ለመጻፍ በተረጋገጠ አባል መለያ ይግቡ።'
                  : 'Anyone can read comments. Only Admin-approved members can write or edit comments.'
                : isAm
                  ? 'አስተያየት ለመጻፍ የአስተዳዳሪ/ባለቤት የአባልነት ማረጋገጫ ያስፈልጋል።'
                  : 'Your account is awaiting Admin/Owner approval before you can post or edit comments.'}
            </span>
          </span>
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="text-xs font-bold text-[#0F172A] hover:text-[#B45309] underline cursor-pointer"
            >
              {isAm ? 'በGoogle ይግቡ' : 'Sign in with Google'}
            </button>
          )}
        </div>
      )}

      {/* Publicly Visible Comments List */}
      {loading ? (
        <p className="text-xs text-slate-500">
          {isAm ? 'አስተያየቶች በመጫን ላይ...' : 'Loading comments...'}
        </p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-500 italic">
          {isAm
            ? 'እስካሁን የተጻፈ አስተያየት የለም።'
            : 'No comments yet. Approved members can add the first note.'}
        </p>
      ) : (
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {comments.map((comment) => {
            const isEditing = editingId === comment.id;
            return (
              <div
                key={comment.id}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-[#0F172A] truncate">
                      {comment.authorName}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-[#92400E]">
                      {comment.authorRoleLabel}
                    </span>
                    {comment.isEdited && (
                      <span className="text-[10px] text-slate-400">
                        ({isAm ? 'ተስተካክሏል' : 'edited'})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono-tabular text-slate-400">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                    {comment.canEdit && !isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditBody(comment.body);
                        }}
                        aria-label="Edit comment"
                        className="p-1 text-slate-500 hover:text-[#0F172A] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {comment.canDelete && !isEditing && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(comment.id)}
                        aria-label="Delete comment"
                        className="p-1 text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      rows={2}
                      maxLength={1000}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditBody('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>{isAm ? 'ተው' : 'Cancel'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit || editBody.trim().length < 2}
                        onClick={() => void handleSaveEdit(comment.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="w-3 h-3 text-[#F59E0B]" />
                        <span>{isAm ? 'አስቀምጥ' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {comment.body}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
