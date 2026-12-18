import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  INTERVIEW_ROUND_TYPES,
  INTERVIEW_STATUSES,
  JOB_TYPES,
  MAX_INTERVIEWS_PER_APP,
  MAX_STATUS_HISTORY_PER_APP,
  MAX_TAGS_PER_APP,
  MAX_TASKS_PER_APP,
  PRIORITIES,
  WORK_MODES,
} from '../constants/application.js';

const interviewSchema = new mongoose.Schema(
  {
    roundName: {
      type: String,
      required: [true, 'Round name is required'],
      trim: true,
      maxlength: 100,
    },
    roundType: {
      type: String,
      enum: INTERVIEW_ROUND_TYPES,
      default: 'Technical',
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Interview date and time is required'],
    },
    durationMinutes: {
      type: Number,
      min: 10,
      max: 480,
      default: 45,
    },
    format: {
      type: String,
      enum: ['Video', 'Phone', 'Onsite', 'Take-Home'],
      default: 'Video',
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    interviewer: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    status: {
      type: String,
      enum: INTERVIEW_STATUSES,
      default: 'Scheduled',
    },
    prepNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    outcomeNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  { _id: true, timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 160,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  { _id: true, timestamps: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    fromStatus: {
      type: String,
      default: null,
    },
    toStatus: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    roleTitle: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [140, 'Role title cannot exceed 140 characters'],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Saved',
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Hybrid',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    salaryRange: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    appliedDate: {
      type: Date,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
    },
    recruiterName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= MAX_TAGS_PER_APP,
        message: `Maximum ${MAX_TAGS_PER_APP} tags allowed per application`,
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    interviews: {
      type: [interviewSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= MAX_INTERVIEWS_PER_APP,
        message: `Maximum ${MAX_INTERVIEWS_PER_APP} interview rounds allowed per application`,
      },
    },
    tasks: {
      type: [taskSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= MAX_TASKS_PER_APP,
        message: `Maximum ${MAX_TASKS_PER_APP} action items allowed per application`,
      },
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= MAX_STATUS_HISTORY_PER_APP,
        message: `Maximum ${MAX_STATUS_HISTORY_PER_APP} status history entries allowed per application`,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

applicationSchema.index({ userId: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, status: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, deadline: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, appliedDate: -1, updatedAt: -1 });
applicationSchema.index({ userId: 1, company: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, createdAt: -1, updatedAt: -1 });

export const Application =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);
