import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getSkillEligibility } from '../utils/skillEligibility';

const STATUS_CLASS = {
  pending: 'tag',
  accepted: 'inline-flex items-center px-2 py-0.5 text-xs rounded bg-[var(--ink)] text-white border border-[var(--ink)]',
  rejected: 'inline-flex items-center px-2 py-0.5 text-xs rounded border border-dashed border-[var(--border-strong)] text-[var(--ink-muted)]',
};

export default function Requests() {
  const { user } = useAuth();
  const myEligibility = getSkillEligibility(user);

  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [tab, setTab] = useState('incoming');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getRequests();
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleRespond = async (id, status) => {
    setError('');
    try {
      await api.respondRequest(id, status);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    setError('');
    try {
      await api.cancelRequest(id);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeList = (tab === 'incoming' ? incoming : outgoing).filter(
    (item) => statusFilter === 'all' || item.status === statusFilter
  );

  const allRequests = [...incoming, ...outgoing];
  const counts = {
    pending: allRequests.filter((r) => r.status === 'pending').length,
    accepted: allRequests.filter((r) => r.status === 'accepted').length,
    rejected: allRequests.filter((r) => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-xl font-semibold">Exchange Requests</h1>
        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
          Accept or reject incoming swap proposals and track sent requests.
        </p>
      </div>

      <div className="panel grid grid-cols-3 divide-x divide-[var(--border)]">
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">Pending</div>
          <div className="text-xl font-semibold tabular-nums mt-1">{counts.pending}</div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">Accepted</div>
          <div className="text-xl font-semibold tabular-nums mt-1">{counts.accepted}</div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">Rejected</div>
          <div className="text-xl font-semibold tabular-nums mt-1">{counts.rejected}</div>
        </div>
      </div>

      {!myEligibility.eligible && (
        <div className="notice">
          Add {myEligibility.missingReason} in{' '}
          <Link to="/skills" className="underline font-medium">
            My Skills
          </Link>{' '}
          to send or receive exchange requests.
        </div>
      )}

      {error && <div className="notice">{error}</div>}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded border border-[var(--border)] bg-[var(--surface-muted)] w-fit">
          <button
            onClick={() => setTab('incoming')}
            className={`px-3.5 py-1 rounded text-xs font-medium transition-colors ${
              tab === 'incoming'
                ? 'bg-white text-[var(--ink)] border border-[var(--border)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Incoming ({incoming.length})
          </button>
          <button
            onClick={() => setTab('outgoing')}
            className={`px-3.5 py-1 rounded text-xs font-medium transition-colors ${
              tab === 'outgoing'
                ? 'bg-white text-[var(--ink)] border border-[var(--border)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Sent ({outgoing.length})
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="field w-fit text-xs py-1.5"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-[var(--ink-muted)]">Loading requests...</div>
        ) : activeList.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--ink-muted)]">
            No {tab} requests found. Visit Discover to propose a skill exchange.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {activeList.map((req) => {
              const peer = tab === 'incoming' ? req.sender : req.receiver;
              const senderEligibility = getSkillEligibility(req.sender);
              const acceptDisabled = !myEligibility.eligible || !senderEligibility.eligible;
              const acceptDisabledReason = !myEligibility.eligible
                ? `Add ${myEligibility.missingReason} in My Skills to accept requests`
                : !senderEligibility.eligible
                  ? `${peer?.name || 'Sender'} must add ${senderEligibility.missingReason} before this request can be accepted`
                  : '';

              return (
                <li
                  key={req._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{peer?.name || 'Student'}</span>
                      <span className="text-xs text-[var(--ink-secondary)]">
                        {peer?.college}
                        {peer?.department ? ` · ${peer.department}` : ''}
                      </span>
                      <span className={`${STATUS_CLASS[req.status]} capitalize`}>{req.status}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="tag font-medium">
                        {tab === 'incoming' ? 'Offers:' : 'You offer:'} {req.offeredSkill}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      <span className="tag-outline font-medium">
                        {tab === 'incoming' ? 'Wants:' : 'You learn:'} {req.requestedSkill}
                      </span>
                    </div>

                    {req.message && (
                      <p className="text-xs text-[var(--ink-secondary)] pt-0.5">{req.message}</p>
                    )}
                    {tab === 'incoming' && req.status === 'pending' && !senderEligibility.eligible && (
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        {peer?.name || 'Sender'} must add {senderEligibility.missingReason} before this request can be accepted.
                      </p>
                    )}
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {tab === 'incoming' && req.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleRespond(req._id, 'accepted')}
                          disabled={acceptDisabled}
                          title={acceptDisabledReason || undefined}
                          className="btn-primary"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => handleRespond(req._id, 'rejected')}
                          className="btn-secondary"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}

                    {tab === 'outgoing' && req.status === 'pending' && (
                      <button
                        onClick={() => handleCancel(req._id)}
                        className="btn-secondary"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
