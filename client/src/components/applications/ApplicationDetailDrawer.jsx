import { useEffect, useState } from 'react';
import {
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  History,
  Mail,
  MapPin,
  Plus,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import {
  APPLICATION_STATUSES,
  INTERVIEW_FORMATS,
  INTERVIEW_ROUND_TYPES,
} from '../../constants/application';
import { formatDate, formatDateTime, getDeadlineUrgency, toInputDateTime } from '../../utils/dateUtils';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { CompanyAvatar } from '../common/CompanyAvatar';

const DEFAULT_INTERVIEW_FORM = {
  roundName: '',
  roundType: 'Technical',
  scheduledAt: '',
  durationMinutes: 45,
  format: 'Video',
  meetingLink: '',
  interviewer: '',
  prepNotes: '',
};

export function ApplicationDetailDrawer({
  application,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onAddInterview,
  onUpdateInterview,
  onDeleteInterview,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [interviewForm, setInterviewForm] = useState(DEFAULT_INTERVIEW_FORM);
  const [interviewError, setInterviewError] = useState('');
  const [savingInterview, setSavingInterview] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [savingTask, setSavingTask] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setShowInterviewForm(false);
    setInterviewError('');
    setNewTaskTitle('');
    setActiveTab('overview');
  }, [application?.id]);

  useEffect(() => {
    if (!application) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const urgency =
    !['Rejected', 'Withdrawn'].includes(application.status)
      ? getDeadlineUrgency(application.deadline)
      : null;

  const interviews = application.interviews || [];
  const tasks = application.tasks || [];
  const history = [...(application.statusHistory || [])].reverse();
  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskProgressPct =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const openNewInterviewForm = () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(11, 0, 0, 0);
    setInterviewForm({
      ...DEFAULT_INTERVIEW_FORM,
      scheduledAt: toInputDateTime(tomorrow),
    });
    setInterviewError('');
    setShowInterviewForm(true);
  };

  const handleInterviewSubmit = async (e) => {
    e.preventDefault();
    setInterviewError('');

    if (!interviewForm.roundName.trim()) {
      setInterviewError('Round name is required.');
      return;
    }
    if (!interviewForm.scheduledAt) {
      setInterviewError('Interview date & time is required.');
      return;
    }
    const duration = Number(interviewForm.durationMinutes);
    if (!Number.isInteger(duration) || duration < 10 || duration > 480) {
      setInterviewError('Duration must be between 10 and 480 minutes.');
      return;
    }
    if (
      interviewForm.meetingLink.trim() &&
      !/^https?:\/\/.+/i.test(interviewForm.meetingLink.trim())
    ) {
      setInterviewError('Meeting link must start with http:// or https://');
      return;
    }

    setSavingInterview(true);
    try {
      await onAddInterview(application.id, {
        ...interviewForm,
        roundName: interviewForm.roundName.trim(),
        scheduledAt: new Date(interviewForm.scheduledAt).toISOString(),
        durationMinutes: duration,
        meetingLink: interviewForm.meetingLink.trim(),
        interviewer: interviewForm.interviewer.trim(),
        prepNotes: interviewForm.prepNotes.trim(),
      });
      setShowInterviewForm(false);
      setInterviewForm(DEFAULT_INTERVIEW_FORM);
    } catch (err) {
      setInterviewError(err.message || 'Could not schedule interview.');
    } finally {
      setSavingInterview(false);
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    setSavingTask(true);
    try {
      await onAddTask(application.id, { title });
      setNewTaskTitle('');
    } finally {
      setSavingTask(false);
    }
  };

  const drawerTabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'interviews', label: `Interviews (${interviews.length})`, icon: CalendarClock },
    { id: 'tasks', label: `Checklist (${completedTasks}/${tasks.length})`, icon: CheckSquare },
    { id: 'timeline', label: `Timeline (${history.length})`, icon: History },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${application.company} application details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 to-white px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <CompanyAvatar company={application.company} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    {application.company}
                  </h2>
                  <PriorityBadge priority={application.priority} />
                </div>
                <p className="mt-0.5 text-sm font-semibold text-slate-600">
                  {application.roleTitle}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {application.jobType}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {application.workMode}
                  </span>
                  {application.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {application.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail drawer"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Pipeline Stage:</span>
              <select
                aria-label="Update application stage"
                value={application.status}
                onChange={(e) => onStatusChange(application.id, e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(application)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Details
              </button>

              {confirmDelete ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDelete(application)}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Drawer Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Application detail sections"
            className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70 sm:grid-cols-4"
          >
            {drawerTabs.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Applied Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {formatDate(application.appliedDate)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Deadline
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {formatDate(application.deadline)}
                    </span>
                    {urgency && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${urgency.tone}`}
                      >
                        {urgency.label}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Compensation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {application.salaryRange || 'Not specified'}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Source
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {application.source || 'Not specified'}
                  </p>
                </div>

                {(application.recruiterName || application.recruiterEmail) && (
                  <div className="border-t border-slate-200 pt-3 sm:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Recruiter / Contact
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-sm text-slate-800">
                      {application.recruiterName && (
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <User className="h-4 w-4 text-slate-400" />
                          {application.recruiterName}
                        </span>
                      )}
                      {application.recruiterEmail && (
                        <a
                          href={`mailto:${application.recruiterEmail}`}
                          className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:underline"
                        >
                          <Mail className="h-4 w-4" />
                          {application.recruiterEmail}
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {application.jobUrl && (
                  <div className="border-t border-slate-200 pt-3 sm:col-span-2">
                    <a
                      href={application.jobUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary inline-flex px-3 py-1.5 text-xs text-indigo-700"
                    >
                      Open Job Posting <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {(application.tags || []).length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Tags
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {application.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Notes & Prep Context
                </h3>
                <div className="mt-2 rounded-2xl border border-slate-200/90 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700 shadow-sm">
                  {application.notes || 'No notes recorded yet. Click Edit Details to add notes.'}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'interviews' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-600">
                  Track every screening, assessment, and technical round.
                </p>
                <button
                  type="button"
                  onClick={openNewInterviewForm}
                  className="btn-primary px-3.5 py-2 text-xs"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Schedule Round
                </button>
              </div>

              {showInterviewForm && (
                <form
                  noValidate
                  onSubmit={handleInterviewSubmit}
                  className="space-y-3.5 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900">
                      Schedule Interview Round
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowInterviewForm(false)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>

                  {interviewError && (
                    <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                      {interviewError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Round Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={interviewForm.roundName}
                        onChange={(e) =>
                          setInterviewForm((p) => ({ ...p, roundName: e.target.value }))
                        }
                        placeholder="e.g. Technical Round 1"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Round Type
                      </label>
                      <select
                        value={interviewForm.roundType}
                        onChange={(e) =>
                          setInterviewForm((p) => ({ ...p, roundType: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      >
                        {INTERVIEW_ROUND_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Date & Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={interviewForm.scheduledAt}
                        onChange={(e) =>
                          setInterviewForm((p) => ({ ...p, scheduledAt: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Format
                        </label>
                        <select
                          value={interviewForm.format}
                          onChange={(e) =>
                            setInterviewForm((p) => ({ ...p, format: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                          {INTERVIEW_FORMATS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Duration (m)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={480}
                          value={interviewForm.durationMinutes}
                          onChange={(e) =>
                            setInterviewForm((p) => ({
                              ...p,
                              durationMinutes: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Interviewer
                      </label>
                      <input
                        type="text"
                        value={interviewForm.interviewer}
                        onChange={(e) =>
                          setInterviewForm((p) => ({ ...p, interviewer: e.target.value }))
                        }
                        placeholder="Name & title"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Meeting Link
                      </label>
                      <input
                        type="url"
                        value={interviewForm.meetingLink}
                        onChange={(e) =>
                          setInterviewForm((p) => ({ ...p, meetingLink: e.target.value }))
                        }
                        placeholder="https://meet.google.com/..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Prep Notes
                    </label>
                    <textarea
                      rows={2}
                      value={interviewForm.prepNotes}
                      onChange={(e) =>
                        setInterviewForm((p) => ({ ...p, prepNotes: e.target.value }))
                      }
                      placeholder="Topics to review or questions to ask..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingInterview}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      {savingInterview ? 'Saving...' : 'Save Interview Round'}
                    </button>
                  </div>
                </form>
              )}

              {interviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center text-sm text-slate-500">
                  No interview rounds scheduled yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {interviews.map((round) => {
                    const roundId = round.id || round._id;
                    const statusColors = {
                      Scheduled: 'bg-blue-50 text-blue-700 ring-blue-200',
                      Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
                      Cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
                    };
                    return (
                      <div
                        key={roundId}
                        className="card-surface p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900">
                                {round.roundName}
                              </h4>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                                  statusColors[round.status] || statusColors.Scheduled
                                }`}
                              >
                                {round.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {round.roundType} • {round.format} • {round.durationMinutes} min
                              {round.interviewer ? ` • with ${round.interviewer}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {round.status === 'Scheduled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateInterview(application.id, roundId, {
                                    status: 'Completed',
                                  })
                                }
                                title="Mark completed"
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Done
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteInterview(application.id, roundId)}
                              title="Remove interview round"
                              aria-label="Remove interview round"
                              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <Clock className="h-3.5 w-3.5 text-indigo-500" />
                            {formatDateTime(round.scheduledAt)}
                          </span>
                          {round.meetingLink && (
                            <a
                              href={round.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 ring-1 ring-indigo-200/70 hover:bg-indigo-100"
                            >
                              <Video className="h-3.5 w-3.5" />
                              Join meeting
                            </a>
                          )}
                        </div>

                        {(round.prepNotes || round.outcomeNotes) && (
                          <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                            {round.prepNotes && (
                              <p>
                                <span className="font-bold text-slate-900">Prep: </span>
                                {round.prepNotes}
                              </p>
                            )}
                            {round.outcomeNotes && (
                              <p>
                                <span className="font-bold text-slate-900">Outcome: </span>
                                {round.outcomeNotes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              {tasks.length > 0 && (
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Preparation Progress</span>
                    <span className="tabular-nums">
                      {completedTasks} of {tasks.length} completed ({taskProgressPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${taskProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <form onSubmit={handleTaskSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a prep or follow-up action item..."
                  aria-label="New action item"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="submit"
                  disabled={savingTask || !newTaskTitle.trim()}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Task
                </button>
              </form>

              {tasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center text-sm text-slate-500">
                  No checklist items yet. Add prep tasks or follow-up reminders above.
                </div>
              ) : (
                <div className="card-surface divide-y divide-slate-100 overflow-hidden">
                  {tasks.map((task) => {
                    const taskId = task.id || task._id;
                    return (
                      <div
                        key={taskId}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50"
                      >
                        <label className="flex flex-1 cursor-pointer items-center gap-3 text-sm">
                          <input
                            type="checkbox"
                            checked={Boolean(task.completed)}
                            onChange={() =>
                              onToggleTask(application.id, taskId, !task.completed)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span
                            className={
                              task.completed
                                ? 'text-slate-400 line-through'
                                : 'font-semibold text-slate-800'
                            }
                          >
                            {task.title}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(application.id, taskId)}
                          aria-label="Delete task"
                          className="rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-500">No stage history recorded.</p>
              ) : (
                history.map((entry, idx) => (
                  <div
                    key={entry.id || entry._id || idx}
                    className="card-surface flex items-start gap-3 p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          {entry.fromStatus && (
                            <>
                              <StatusBadge status={entry.fromStatus} />
                              <span>→</span>
                            </>
                          )}
                          <StatusBadge status={entry.toStatus} />
                        </div>
                        <span className="text-xs font-medium text-slate-400 tabular-nums">
                          {formatDateTime(entry.changedAt)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="mt-1.5 text-xs text-slate-600">{entry.note}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
