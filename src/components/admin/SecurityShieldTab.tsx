import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  Crown,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { BlockedActor, SecurityIncident } from '../../types/models.ts';

interface SecurityShieldTabProps {
  locale: 'en' | 'am';
  isOwner: boolean;
  getIdToken: () => Promise<string | null>;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

export const SecurityShieldTab: React.FC<SecurityShieldTabProps> = ({
  locale,
  isOwner,
  getIdToken,
  onStatus,
  onError,
}) => {
  const isAm = locale === 'am';
  const [loading, setLoading] = useState(true);
  const [blockedActors, setBlockedActors] = useState<BlockedActor[]>([]);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);

  const [blockType, setBlockType] = useState<'ip' | 'email'>('ip');
  const [blockValue, setBlockValue] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadSecurityData = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/security', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to load security shield logs.');
        return;
      }
      setBlockedActors(
        Array.isArray(data.blockedActors) ? data.blockedActors : [],
      );
      setIncidents(Array.isArray(data.incidents) ? data.incidents : []);
    } catch {
      onError('Network error while loading security shield.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, onError]);

  useEffect(() => {
    void loadSecurityData();
  }, [loadSecurityData]);

  const handleManualBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    onError('');
    onStatus('');
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/security/block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          identifierType: blockType,
          identifierValue: blockValue.trim(),
          reason:
            blockReason.trim() || 'Permanently blocked by Primary Owner',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Failed to block target.');
      } else {
        onStatus(
          isAm
            ? `${blockValue.trim()} በቋሚነት ታግዷል።`
            : `${blockValue.trim()} has been permanently blocked.`,
        );
        setBlockValue('');
        setBlockReason('');
        await loadSecurityData();
      }
    } catch {
      onError('Network error while adding block entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnblock = async (actor: BlockedActor) => {
    if (!isOwner) return;
    onError('');
    onStatus('');
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/security/block/${actor.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to unblock entry.');
      } else {
        onStatus(
          isAm
            ? `${actor.identifierValue} ከእገዳ ዝርዝር ተነስቷል።`
            : `Removed ${actor.identifierValue} from permanent blocklist.`,
        );
        await loadSecurityData();
      }
    } catch {
      onError('Network error while unblocking entry.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="bg-[#0F172A] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isAm
                ? 'ራስ-ሰር የጥቃት መከላከያ እና ቋሚ እገዳ'
                : 'Intrusion Shield & Permanent Auto-Block Firewall'}
            </span>
          </div>
          <h2 className="text-xl font-extrabold">
            {isAm
              ? 'የደህንነት መከላከያ ማዕከል (Security Shield)'
              : 'Live Attack Logs & Permanently Blocked Actors'}
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {isAm
              ? 'SQL Injection፣ XSS፣ የስውር ፋይል ፍተሻ፣ የሐሰት ቶከን ሙከራ ወይም ያልተፈቀደ የአስተዳዳሪ ጣልቃ ገብነት ሲገኝ ጠላፊውን ወዲያውኑ በቋሚነት ያግዳል።'
              : 'SQL injection, XSS/SSTI payloads, scanner probes (.env/.git), token tampering, and unauthorized privilege probes are blocked immediately and recorded below.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSecurityData()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isAm ? 'አድስ' : 'Refresh Logs'}</span>
        </button>
      </div>

      {/* Owner-Only Manual Permanent Block Form */}
      {isOwner ? (
        <form
          onSubmit={handleManualBlock}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
            <Crown className="w-4 h-4 text-[#B45309]" />
            <span>
              {isAm
                ? 'የዋና ባለቤት ቋሚ እገዳ መሣሪያ'
                : 'Primary Owner Manual Permanent Block'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <select
              value={blockType}
              onChange={(e) =>
                setBlockType(e.target.value === 'email' ? 'email' : 'ip')
              }
              className="md:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
            >
              <option value="ip">IP Address</option>
              <option value="email">Email Account</option>
            </select>

            <input
              type="text"
              required
              value={blockValue}
              onChange={(e) => setBlockValue(e.target.value)}
              placeholder={
                blockType === 'ip' ? 'e.g. 203.0.113.45' : 'attacker@example.com'
              }
              className="md:col-span-4 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />

            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder={
                isAm
                  ? 'ምክንያት (ለምሳሌ፡ የጠለፋ ሙከራ)...'
                  : 'Reason (e.g. Repeated unauthorized access probe)'
              }
              className="md:col-span-4 rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#DC2626] text-white rounded-lg hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{isAm ? 'በቋሚነት አግድ' : 'Block Forever'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2 text-xs font-semibold text-[#92400E]">
          <Lock className="w-4 h-4 text-[#B45309] shrink-0" />
          <span>
            {isAm
              ? 'የእገዳ ዝርዝርን የመጨመር ወይም የመሰረዝ ሥልጣን ለዋናው ባለቤት ብቻ የተወሰነ ነው።'
              : 'Admins can inspect security incidents in read-only mode. Only the Primary Owner can add or remove permanent blocks.'}
          </span>
        </div>
      )}

      {/* Split Grid: Permanently Blocked Actors & Recent Security Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Blocked Actors */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <Ban className="w-4 h-4 text-[#DC2626]" />
              <span>
                {isAm ? 'በቋሚነት የታገዱ' : 'Permanently Blocked'} (
                {blockedActors.length})
              </span>
            </h3>
          </div>

          {loading ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Loading blocklist...
            </div>
          ) : blockedActors.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {isAm
                ? 'እስካሁን በቋሚነት የታገደ ጠላፊ የለም።'
                : 'No permanently blocked IPs or accounts recorded.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {blockedActors.map((actor) => (
                <div
                  key={actor.id}
                  className="p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-red-100 text-red-800">
                        {actor.identifierType}
                      </span>
                      <span className="text-xs font-mono-tabular font-bold text-[#0F172A] truncate">
                        {actor.identifierValue}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">
                      {actor.reason}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-slate-400">
                      {actor.detectedPath ? `${actor.detectedPath} · ` : ''}
                      {new Date(actor.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => void handleUnblock(actor)}
                      title="Unblock"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                      <span>{isAm ? 'ፍታ' : 'Unblock'}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Security Incidents */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#B45309]" />
              <span>
                {isAm
                  ? 'የተመዘገቡ የጥቃት እና የቅጂ ሙከራዎች'
                  : 'Security Incidents & Protection Telemetry'}
                {' '}({incidents.length})
              </span>
            </h3>
          </div>

          {loading ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Loading security incidents...
            </div>
          ) : incidents.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {isAm
                ? 'ምንም የጥቃት ሙከራ አልተመዘገበም።'
                : 'No security incidents detected.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                          inc.autoBlocked
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {inc.attackType}
                      </span>
                      {inc.autoBlocked && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#0F172A] text-amber-300">
                          AUTO-BLOCKED
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-400">
                      {new Date(inc.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="text-xs font-mono-tabular text-slate-700">
                    <span className="font-bold">{inc.requestMethod}</span>{' '}
                    {inc.requestPath}
                    {inc.ipAddress ? ` · IP: ${inc.ipAddress}` : ''}
                    {inc.email ? ` · User: ${inc.email}` : ''}
                  </div>

                  {inc.details && (
                    <p className="text-xs text-slate-600">{inc.details}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
