import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  INTERVIEW_ROUND_TYPES,
  INTERVIEW_STATUSES,
  JOB_TYPES,
  MAX_TAGS_PER_APP,
  PRIORITIES,
  WORK_MODES,
} from '../constants/application.js';

const optionalNullableDate = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const parsed = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid date value',
      });
      return z.NEVER;
    }
    return parsed;
  });

const scheduledAtField = z.union([z.string(), z.date()]).transform((val, ctx) => {
  const parsed = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(parsed.getTime())) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Please provide a valid interview date and time',
    });
    return z.NEVER;
  }
  return parsed;
});

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    'URL must start with http:// or https://'
  );

const optionalEmail = z
  .string()
  .trim()
  .max(140)
  .refine(
    (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    'Please provide a valid recruiter email'
  );

function hasAtLeastOneProvidedField(data) {
  return Object.values(data).some((value) => value !== undefined);
}

export const createApplicationSchema = z.object({
  company: z
    .string({ required_error: 'Company name is required' })
    .trim()
    .min(1, 'Company name is required')
    .max(120),
  roleTitle: z
    .string({ required_error: 'Role title is required' })
    .trim()
    .min(1, 'Role title is required')
    .max(140),
  status: z.enum(APPLICATION_STATUSES).optional().default('Saved'),
  jobType: z.enum(JOB_TYPES).optional().default('Full-time'),
  workMode: z.enum(WORK_MODES).optional().default('Hybrid'),
  location: z.string().trim().max(120).optional().default(''),
  salaryRange: z.string().trim().max(80).optional().default(''),
  jobUrl: optionalHttpUrl.optional().default(''),
  source: z.string().trim().max(80).optional().default(''),
  priority: z.enum(PRIORITIES).optional().default('Medium'),
  appliedDate: optionalNullableDate,
  deadline: optionalNullableDate,
  recruiterName: z.string().trim().max(100).optional().default(''),
  recruiterEmail: optionalEmail.optional().default(''),
  tags: z
    .array(z.string().trim().min(1).max(32))
    .max(MAX_TAGS_PER_APP, `Maximum ${MAX_TAGS_PER_APP} tags allowed`)
    .optional()
    .default([]),
  notes: z.string().trim().max(5000).optional().default(''),
  statusNote: z.string().trim().max(300).optional(),
});

export const updateApplicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Company name is required').max(120).optional(),
    roleTitle: z.string().trim().min(1, 'Role title is required').max(140).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    jobType: z.enum(JOB_TYPES).optional(),
    workMode: z.enum(WORK_MODES).optional(),
    location: z.string().trim().max(120).optional(),
    salaryRange: z.string().trim().max(80).optional(),
    jobUrl: optionalHttpUrl.optional(),
    source: z.string().trim().max(80).optional(),
    priority: z.enum(PRIORITIES).optional(),
    appliedDate: optionalNullableDate,
    deadline: optionalNullableDate,
    recruiterName: z.string().trim().max(100).optional(),
    recruiterEmail: optionalEmail.optional(),
    tags: z
      .array(z.string().trim().min(1).max(32))
      .max(MAX_TAGS_PER_APP, `Maximum ${MAX_TAGS_PER_APP} tags allowed`)
      .optional(),
    notes: z.string().trim().max(5000).optional(),
    statusNote: z.string().trim().max(300).optional(),
  })
  .refine(hasAtLeastOneProvidedField, {
    message: 'At least one field must be provided to update',
  });

export const updateStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES, {
    required_error: 'Status is required',
  }),
  note: z.string().trim().max(300).optional().default(''),
});

export const createInterviewSchema = z.object({
  roundName: z
    .string({ required_error: 'Round name is required' })
    .trim()
    .min(1, 'Round name is required')
    .max(100),
  roundType: z.enum(INTERVIEW_ROUND_TYPES).optional().default('Technical'),
  scheduledAt: scheduledAtField,
  durationMinutes: z.coerce.number().int().min(10).max(480).optional().default(45),
  format: z.enum(['Video', 'Phone', 'Onsite', 'Take-Home']).optional().default('Video'),
  meetingLink: optionalHttpUrl.optional().default(''),
  interviewer: z.string().trim().max(120).optional().default(''),
  status: z.enum(INTERVIEW_STATUSES).optional().default('Scheduled'),
  prepNotes: z.string().trim().max(2000).optional().default(''),
  outcomeNotes: z.string().trim().max(2000).optional().default(''),
});

export const updateInterviewSchema = z
  .object({
    roundName: z.string().trim().min(1, 'Round name is required').max(100).optional(),
    roundType: z.enum(INTERVIEW_ROUND_TYPES).optional(),
    scheduledAt: scheduledAtField.optional(),
    durationMinutes: z.coerce.number().int().min(10).max(480).optional(),
    format: z.enum(['Video', 'Phone', 'Onsite', 'Take-Home']).optional(),
    meetingLink: optionalHttpUrl.optional(),
    interviewer: z.string().trim().max(120).optional(),
    status: z.enum(INTERVIEW_STATUSES).optional(),
    prepNotes: z.string().trim().max(2000).optional(),
    outcomeNotes: z.string().trim().max(2000).optional(),
  })
  .refine(hasAtLeastOneProvidedField, {
    message: 'At least one interview field must be provided to update',
  });

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(1, 'Task title is required')
    .max(160),
  completed: z.boolean().optional().default(false),
  dueDate: optionalNullableDate,
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title is required').max(160).optional(),
    completed: z.boolean().optional(),
    dueDate: optionalNullableDate,
  })
  .refine(hasAtLeastOneProvidedField, {
    message: 'At least one task field must be provided to update',
  });
