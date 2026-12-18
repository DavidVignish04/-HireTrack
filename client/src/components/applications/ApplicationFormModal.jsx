import { useEffect, useState } from 'react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  PRIORITIES,
  WORK_MODES,
} from '../../constants/application';
import { toInputDate } from '../../utils/dateUtils';
import { Modal } from '../common/Modal';

const EMPTY_FORM = {
  company: '',
  roleTitle: '',
  status: 'Applied',
  priority: 'Medium',
  jobType: 'Full-time',
  workMode: 'Hybrid',
  location: '',
  salaryRange: '',
  jobUrl: '',
  source: '',
  appliedDate: '',
  deadline: '',
  recruiterName: '',
  recruiterEmail: '',
  tagsInput: '',
  notes: '',
};

export function ApplicationFormModal({
  open,
  onClose,
  initialData,
  defaultStatus = 'Applied',
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(initialData?.id);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialData) {
      setForm({
        company: initialData.company || '',
        roleTitle: initialData.roleTitle || '',
        status: initialData.status || 'Saved',
        priority: initialData.priority || 'Medium',
        jobType: initialData.jobType || 'Full-time',
        workMode: initialData.workMode || 'Hybrid',
        location: initialData.location || '',
        salaryRange: initialData.salaryRange || '',
        jobUrl: initialData.jobUrl || '',
        source: initialData.source || '',
        appliedDate: toInputDate(initialData.appliedDate),
        deadline: toInputDate(initialData.deadline),
        recruiterName: initialData.recruiterName || '',
        recruiterEmail: initialData.recruiterEmail || '',
        tagsInput: (initialData.tags || []).join(', '),
        notes: initialData.notes || '',
      });
    } else {
      const stage = APPLICATION_STATUSES.includes(defaultStatus)
        ? defaultStatus
        : 'Applied';
      setForm({
        ...EMPTY_FORM,
        status: stage,
        appliedDate: stage === 'Saved' ? '' : toInputDate(new Date()),
      });
    }
  }, [open, initialData, defaultStatus]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.company.trim()) {
      setError('Company name is required.');
      return;
    }
    if (!form.roleTitle.trim()) {
      setError('Role title is required.');
      return;
    }
    if (form.jobUrl.trim() && !/^https?:\/\/.+/i.test(form.jobUrl.trim())) {
      setError('Job posting URL must start with http:// or https://');
      return;
    }
    if (
      form.recruiterEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.recruiterEmail.trim())
    ) {
      setError('Please enter a valid recruiter email address.');
      return;
    }

    const tags = form.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      company: form.company.trim(),
      roleTitle: form.roleTitle.trim(),
      status: form.status,
      priority: form.priority,
      jobType: form.jobType,
      workMode: form.workMode,
      location: form.location.trim(),
      salaryRange: form.salaryRange.trim(),
      jobUrl: form.jobUrl.trim(),
      source: form.source.trim(),
      appliedDate: form.appliedDate ? new Date(`${form.appliedDate}T12:00:00`).toISOString() : null,
      deadline: form.deadline ? new Date(`${form.deadline}T23:59:00`).toISOString() : null,
      recruiterName: form.recruiterName.trim(),
      recruiterEmail: form.recruiterEmail.trim(),
      tags,
      notes: form.notes.trim(),
    };

    setSubmitting(true);
    try {
      await onSubmit(payload, initialData?.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save application.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${initialData.company}` : 'Add Job Application'}
      subtitle={
        isEdit
          ? 'Update application metadata, deadlines, and notes.'
          : 'Track a new role across your recruitment pipeline.'
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Company <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.company}
              onChange={(e) => handleChange('company', e.target.value)}
              placeholder="e.g. Frigga Cloud"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Role Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.roleTitle}
              onChange={(e) => handleChange('roleTitle', e.target.value)}
              placeholder="e.g. Software Developer Intern"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Current Stage
            </label>
            <select
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className={inputClass}
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Priority
            </label>
            <select
              value={form.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              className={inputClass}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Job Type
            </label>
            <select
              value={form.jobType}
              onChange={(e) => handleChange('jobType', e.target.value)}
              className={inputClass}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Work Mode
            </label>
            <select
              value={form.workMode}
              onChange={(e) => handleChange('workMode', e.target.value)}
              className={inputClass}
            >
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g. Bengaluru / Remote"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Compensation / Stipend
            </label>
            <input
              type="text"
              value={form.salaryRange}
              onChange={(e) => handleChange('salaryRange', e.target.value)}
              placeholder="e.g. ₹40,000 / mo or 15 LPA"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Applied Date
            </label>
            <input
              type="date"
              value={form.appliedDate}
              onChange={(e) => handleChange('appliedDate', e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Application / Follow-up Deadline
            </label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => handleChange('deadline', e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Job Posting URL
            </label>
            <input
              type="url"
              value={form.jobUrl}
              onChange={(e) => handleChange('jobUrl', e.target.value)}
              placeholder="https://company.com/careers/role"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Application Source
            </label>
            <input
              type="text"
              value={form.source}
              onChange={(e) => handleChange('source', e.target.value)}
              placeholder="e.g. LinkedIn, Referral, Direct"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Recruiter / Contact Name
            </label>
            <input
              type="text"
              value={form.recruiterName}
              onChange={(e) => handleChange('recruiterName', e.target.value)}
              placeholder="e.g. Ananya Rao"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Recruiter Email
            </label>
            <input
              type="email"
              value={form.recruiterEmail}
              onChange={(e) => handleChange('recruiterEmail', e.target.value)}
              placeholder="recruiter@company.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={form.tagsInput}
            onChange={(e) => handleChange('tagsInput', e.target.value)}
            placeholder="e.g. MERN, React, Node.js, Remote"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Notes & Preparation Context
          </label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Key requirements, referral details, or interview prep notes..."
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary px-5">
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
