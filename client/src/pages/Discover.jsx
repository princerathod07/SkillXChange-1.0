import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getSkillEligibility } from '../utils/skillEligibility';

const DOMAINS = [
  'All',
  'Programming & Tech',
  'Design & Creative',
  'Data & AI',
  'Business & Marketing',
  'Communication',
];

export default function Discover() {
  const { user } = useAuth();
  const myEligibility = getSkillEligibility(user);

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('All');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [offeredSkill, setOfferedSkill] = useState('');
  const [requestedSkill, setRequestedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [modalError, setModalError] = useState('');
  const [sending, setSending] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getStudents({ search, domain });
      setStudents(data.students || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, domain]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 200);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const openRequestModal = (student) => {
    const studentEligibility = getSkillEligibility(student);
    if (!myEligibility.eligible || !studentEligibility.eligible) return;
    setSelectedStudent(student);
    setOfferedSkill(user?.teachSkills?.[0]?.name || '');
    setRequestedSkill(student.teachSkills?.[0]?.name || '');
    setMessage('');
    setModalError('');
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setModalError('');
    setSending(true);
    try {
      await api.sendRequest({
        receiverId: selectedStudent._id,
        offeredSkill,
        requestedSkill,
        message,
      });
      setSelectedStudent(null);
      setFeedback(`Exchange request sent to ${selectedStudent.name}.`);
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Skill Discovery</h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Search and filter students by skill domain.
          </p>
        </div>
        <span className="text-xs text-[var(--ink-muted)] tabular-nums">
          {loading ? 'Loading...' : `${students.length} student${students.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {feedback && <div className="notice">{feedback}</div>}

      {!myEligibility.eligible && (
        <div className="notice">
          Add {myEligibility.missingReason} in{' '}
          <Link to="/skills" className="underline font-medium">
            My Skills
          </Link>{' '}
          to send or receive exchange requests.
        </div>
      )}

      <div className="panel p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by skill (React, Figma, Python), student name, college, or department..."
            className="field pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)] mr-1.5">
            Domain:
          </span>
          {DOMAINS.map((item) => (
            <button
              key={item}
              onClick={() => setDomain(item)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors border ${
                domain === item
                  ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {item === 'All' ? 'All Domains' : item}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[var(--ink-muted)]">Loading students...</div>
      ) : students.length === 0 ? (
        <div className="panel p-10 text-center text-sm text-[var(--ink-secondary)]">
          No students match this search or domain filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students.map((stu) => {
            const studentEligibility = getSkillEligibility(stu);
            const canSendRequest = myEligibility.eligible && studentEligibility.eligible;
            const disabledReason = !studentEligibility.eligible
              ? `${stu.name} must add ${studentEligibility.missingReason} to receive requests`
              : !myEligibility.eligible
                ? `Add ${myEligibility.missingReason} in My Skills to send requests`
                : '';

            return (
              <div key={stu._id} className="panel p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold">{stu.name}</h3>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {stu.college || 'College N/A'}
                        {stu.department ? ` · ${stu.department}` : ''}
                      </p>
                    </div>
                    {stu.year && <span className="tag-outline">{stu.year}</span>}
                  </div>

                  {stu.bio && (
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{stu.bio}</p>
                  )}

                  <div className="space-y-2.5 pt-1">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                        Can Teach
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {stu.teachSkills?.length ? (
                          stu.teachSkills.map((s) => (
                            <span key={s._id} className="tag font-medium">
                              {s.name}
                              <span className="text-[var(--ink-muted)] font-normal">· {s.level}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--ink-muted)]">None listed</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                        Wants to Learn
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {stu.learnSkills?.length ? (
                          stu.learnSkills.map((s) => (
                            <span key={s._id} className="tag-outline">
                              {s.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--ink-muted)]">None listed</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {!studentEligibility.eligible && (
                    <p className="notice text-xs py-1.5 px-2.5">
                      Cannot receive requests until they add {studentEligibility.missingReason}.
                    </p>
                  )}
                  <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {(stu.interests || []).slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[11px] text-[var(--ink-muted)]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => openRequestModal(stu)}
                      disabled={!canSendRequest}
                      title={disabledReason || undefined}
                      className="btn-primary whitespace-nowrap"
                    >
                      Request Exchange
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
          <div className="panel w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Request skill exchange</h3>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Propose a swap with {selectedStudent.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && <div className="notice">{modalError}</div>}

            <form onSubmit={handleSendRequest} className="space-y-3.5">
              <div>
                <label className="field-label">Skill you will teach</label>
                <input
                  type="text"
                  required
                  value={offeredSkill}
                  onChange={(e) => setOfferedSkill(e.target.value)}
                  placeholder="e.g. React"
                  list="my-teach-skills"
                  className="field"
                />
                <datalist id="my-teach-skills">
                  {(user?.teachSkills || []).map((s) => (
                    <option key={s._id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="field-label">Skill you want to learn</label>
                <input
                  type="text"
                  required
                  value={requestedSkill}
                  onChange={(e) => setRequestedSkill(e.target.value)}
                  placeholder="e.g. UI/UX Design"
                  list="peer-teach-skills"
                  className="field"
                />
                <datalist id="peer-teach-skills">
                  {(selectedStudent.teachSkills || []).map((s) => (
                    <option key={s._id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="field-label">Note (optional)</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share availability or topics you want to focus on..."
                  className="field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={sending} className="btn-primary">
                  {sending ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
