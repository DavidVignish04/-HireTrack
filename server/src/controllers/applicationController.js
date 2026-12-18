import {
  MAX_INTERVIEWS_PER_APP,
  MAX_STATUS_HISTORY_PER_APP,
  MAX_TAGS_PER_APP,
  MAX_TASKS_PER_APP,
} from '../constants/application.js';
import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findOwnedApplication(applicationId, userId) {
  const application = await Application.findOne({
    _id: applicationId,
    userId,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found', {
      code: 'APPLICATION_NOT_FOUND',
    });
  }

  return application;
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  const unique = new Set();
  for (const tag of tags) {
    const cleaned = String(tag).trim();
    if (cleaned) unique.add(cleaned);
  }
  return Array.from(unique).slice(0, MAX_TAGS_PER_APP);
}

/**
 * Copy only explicitly provided, non-undefined keys from src to target.
 * Preserves intentional clears (e.g., { field: null }) while leaving
 * absent/undefined keys untouched.
 */
function assignProvidedFields(target, src) {
  for (const key of Object.keys(src)) {
    if (src[key] !== undefined) {
      target[key] = src[key];
    }
  }
}

function appendStatusHistory(application, entry) {
  application.statusHistory.push(entry);
  if (application.statusHistory.length > MAX_STATUS_HISTORY_PER_APP) {
    application.statusHistory = application.statusHistory.slice(-MAX_STATUS_HISTORY_PER_APP);
  }
}

function sortInterviewsChronologically(interviews) {
  interviews.sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );
}

const ALLOWED_SORT_FIELDS = new Set([
  'updatedAt',
  'createdAt',
  'deadline',
  'appliedDate',
  'company',
]);

export const listApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    priority = '',
    workMode = '',
    jobType = '',
    sortBy = 'updatedAt',
    sortOrder = 'desc',
  } = req.query;

  const query = { userId: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }
  if (priority && priority !== 'All') {
    query.priority = priority;
  }
  if (workMode && workMode !== 'All') {
    query.workMode = workMode;
  }
  if (jobType && jobType !== 'All') {
    query.jobType = jobType;
  }

  const trimmedSearch = String(search).trim().slice(0, 100);
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    query.$or = [
      { company: regex },
      { roleTitle: regex },
      { location: regex },
      { tags: regex },
      { source: regex },
    ];
  }

  const safeSortField = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'updatedAt';
  const direction = sortOrder === 'asc' ? 1 : -1;

  const applications = await Application.find(query).sort({
    [safeSortField]: direction,
    updatedAt: -1,
  });

  res.json({
    success: true,
    data: {
      applications: applications.map((doc) => doc.toJSON()),
      total: applications.length,
    },
  });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const { statusNote, tags, ...rest } = req.body;
  const initialStatus = rest.status || 'Saved';
  const appliedDate =
    rest.appliedDate !== undefined
      ? rest.appliedDate
      : initialStatus !== 'Saved'
        ? new Date()
        : null;

  const application = await Application.create({
    ...rest,
    userId: req.user._id,
    tags: normalizeTags(tags),
    appliedDate,
    statusHistory: [
      {
        fromStatus: null,
        toStatus: initialStatus,
        note: statusNote || 'Application added to HireTrack',
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const { statusNote, tags, ...updates } = req.body;

  const previousStatus = application.status;

  if (tags !== undefined) {
    application.tags = normalizeTags(tags);
  }

  assignProvidedFields(application, updates);

  const statusChanged = updates.status && updates.status !== previousStatus;
  if (statusChanged) {
    if (updates.status !== 'Saved' && !application.appliedDate && updates.appliedDate === undefined) {
      application.appliedDate = new Date();
    }
    appendStatusHistory(application, {
      fromStatus: previousStatus,
      toStatus: updates.status,
      note: statusNote || `Moved from ${previousStatus} to ${updates.status}`,
    });
  }

  await application.save();

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const { status, note } = req.body;
  const previousStatus = application.status;

  if (status !== previousStatus || note) {
    application.status = status;
    if (status !== 'Saved' && !application.appliedDate) {
      application.appliedDate = new Date();
    }
    appendStatusHistory(application, {
      fromStatus: previousStatus,
      toStatus: status,
      note: note || `Moved from ${previousStatus} to ${status}`,
    });
    await application.save();
  }

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const deleted = await Application.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Application not found', {
      code: 'APPLICATION_NOT_FOUND',
    });
  }

  res.json({
    success: true,
    data: {
      deletedId: String(deleted._id),
    },
  });
});

export const addInterview = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  if (application.interviews.length >= MAX_INTERVIEWS_PER_APP) {
    throw new ApiError(
      400,
      `Maximum ${MAX_INTERVIEWS_PER_APP} interview rounds allowed per application`,
      { code: 'LIMIT_EXCEEDED' }
    );
  }

  application.interviews.push(req.body);
  sortInterviewsChronologically(application.interviews);

  await application.save();

  res.status(201).json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const updateInterview = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const interview = application.interviews.id(req.params.interviewId);

  if (!interview) {
    throw new ApiError(404, 'Interview round not found', {
      code: 'INTERVIEW_NOT_FOUND',
    });
  }

  assignProvidedFields(interview, req.body);
  sortInterviewsChronologically(application.interviews);

  await application.save();

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const interview = application.interviews.id(req.params.interviewId);

  if (!interview) {
    throw new ApiError(404, 'Interview round not found', {
      code: 'INTERVIEW_NOT_FOUND',
    });
  }

  interview.deleteOne();
  await application.save();

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const addTask = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  if (application.tasks.length >= MAX_TASKS_PER_APP) {
    throw new ApiError(
      400,
      `Maximum ${MAX_TASKS_PER_APP} action items allowed per application`,
      { code: 'LIMIT_EXCEEDED' }
    );
  }

  application.tasks.push(req.body);
  await application.save();

  res.status(201).json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const task = application.tasks.id(req.params.taskId);

  if (!task) {
    throw new ApiError(404, 'Action item not found', {
      code: 'TASK_NOT_FOUND',
    });
  }

  assignProvidedFields(task, req.body);
  await application.save();

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const task = application.tasks.id(req.params.taskId);

  if (!task) {
    throw new ApiError(404, 'Action item not found', {
      code: 'TASK_NOT_FOUND',
    });
  }

  task.deleteOne();
  await application.save();

  res.json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
});
