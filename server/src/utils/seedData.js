import crypto from 'crypto';
import { env } from '../config/env.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';

export const DEMO_ACCOUNT = {
  name: 'Alex Morgan',
  get email() {
    return env.demoEmail;
  },
  targetRole: 'Software Developer Intern / Junior Full-Stack Engineer',
};

function addDays(baseDate, days, hour = 10, minute = 0) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function buildDemoApplications(userId) {
  const now = new Date();

  return [
    {
      userId,
      company: 'Frigga Cloud',
      roleTitle: 'Software Developer Intern',
      status: 'Interviewing',
      jobType: 'Internship',
      workMode: 'Remote',
      location: 'Bengaluru / Remote',
      salaryRange: '₹35,000 – ₹45,000 / mo',
      jobUrl: 'https://friggacloud.example/careers/software-developer-intern',
      source: 'Direct Email',
      priority: 'High',
      appliedDate: addDays(now, -9, 11, 0),
      deadline: addDays(now, 3, 23, 59),
      recruiterName: 'Ananya Rao',
      recruiterEmail: 'talent@friggacloud.example',
      tags: ['MERN', 'Cloud', 'Code0'],
      notes: 'Focus on REST API structure, clean React state management, MongoDB indexing, and documented Code0 workflows.',
      interviews: [
        {
          roundName: 'MERN Practical Assessment Review',
          roundType: 'Technical',
          scheduledAt: addDays(now, 2, 14, 30),
          durationMinutes: 45,
          format: 'Video',
          meetingLink: 'https://meet.google.com/frigga-demo-review',
          interviewer: 'Vikram S. (Senior Full-Stack Engineer)',
          status: 'Scheduled',
          prepNotes: 'Walk through HireTrack architecture, API validation, and test suite.',
        },
        {
          roundName: 'Initial Profile Screening',
          roundType: 'Recruiter Screen',
          scheduledAt: addDays(now, -5, 16, 0),
          durationMinutes: 25,
          format: 'Phone',
          interviewer: 'Ananya Rao',
          status: 'Completed',
          outcomeNotes: 'Shortlisted for practical full-stack assessment.',
        },
      ],
      tasks: [
        { title: 'Verify all API tests pass locally', completed: true },
        { title: 'Document 3–5 Code0 VS Code activities in README', completed: false, dueDate: addDays(now, 2) },
        { title: 'Push final code and screenshots to GitHub', completed: false, dueDate: addDays(now, 3) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Saved', note: 'Saved internship opportunity', changedAt: addDays(now, -10) },
        { fromStatus: 'Saved', toStatus: 'Applied', note: 'Shared portfolio and resume', changedAt: addDays(now, -9) },
        { fromStatus: 'Applied', toStatus: 'Interviewing', note: 'Received practical MERN assessment', changedAt: addDays(now, -3) },
      ],
    },
    {
      userId,
      company: 'Stripe',
      roleTitle: 'Backend Engineering Intern',
      status: 'Assessment',
      jobType: 'Internship',
      workMode: 'Hybrid',
      location: 'Bengaluru, IN',
      salaryRange: '₹80,000 / mo',
      jobUrl: 'https://stripe.com/jobs',
      source: 'LinkedIn',
      priority: 'High',
      appliedDate: addDays(now, -6, 9, 30),
      deadline: addDays(now, 1, 20, 0),
      recruiterName: 'Rohan Mehta',
      recruiterEmail: 'rohan.m@stripe.example',
      tags: ['Node.js', 'Payments', 'APIs'],
      notes: 'HackerRank coding challenge focusing on idempotent API design and HTTP edge cases.',
      interviews: [
        {
          roundName: 'Online Coding Assessment',
          roundType: 'Online Assessment',
          scheduledAt: addDays(now, 1, 18, 0),
          durationMinutes: 90,
          format: 'Take-Home',
          status: 'Scheduled',
          prepNotes: 'Review rate limiting, currency rounding in cents, and integration test patterns.',
        },
      ],
      tasks: [
        { title: 'Complete timed practice problem on API parsing', completed: true },
        { title: 'Submit assessment before deadline', completed: false, dueDate: addDays(now, 1) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Applied', note: 'Submitted online application', changedAt: addDays(now, -6) },
        { fromStatus: 'Applied', toStatus: 'Assessment', note: 'Invited to online coding assessment', changedAt: addDays(now, -2) },
      ],
    },
    {
      userId,
      company: 'Postman',
      roleTitle: 'Full Stack Developer Intern',
      status: 'Interviewing',
      jobType: 'Internship',
      workMode: 'Hybrid',
      location: 'Bengaluru, IN',
      salaryRange: '₹60,000 / mo',
      jobUrl: 'https://postman.com/company/careers',
      source: 'Referral',
      priority: 'High',
      appliedDate: addDays(now, -14, 15, 0),
      deadline: null,
      recruiterName: 'Meera Krishnan',
      recruiterEmail: 'meera@postman.example',
      tags: ['React', 'Express', 'REST'],
      notes: 'Referred by alumni. Focus on schema design and frontend state performance.',
      interviews: [
        {
          roundName: 'Frontend & React Architecture Round',
          roundType: 'Technical',
          scheduledAt: addDays(now, 4, 11, 0),
          durationMinutes: 60,
          format: 'Video',
          meetingLink: 'https://zoom.us/j/postman-demo-fe',
          interviewer: 'Karthik Iyer',
          status: 'Scheduled',
          prepNotes: 'Brush up on React hooks, memoization, and accessible form validation.',
        },
        {
          roundName: 'Recruiter Intro Call',
          roundType: 'Recruiter Screen',
          scheduledAt: addDays(now, -8, 12, 0),
          durationMinutes: 30,
          format: 'Video',
          interviewer: 'Meera Krishnan',
          status: 'Completed',
          outcomeNotes: 'Great cultural fit; moved to technical interviews.',
        },
      ],
      tasks: [
        { title: 'Prepare 2 React state debugging stories', completed: false, dueDate: addDays(now, 3) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Applied', note: 'Applied via employee referral', changedAt: addDays(now, -14) },
        { fromStatus: 'Applied', toStatus: 'Interviewing', note: 'Passed recruiter screen', changedAt: addDays(now, -7) },
      ],
    },
    {
      userId,
      company: 'Razorpay',
      roleTitle: 'Associate Software Engineer',
      status: 'Applied',
      jobType: 'Full-time',
      workMode: 'Onsite',
      location: 'Bengaluru, IN',
      salaryRange: '14 – 18 LPA',
      jobUrl: 'https://razorpay.com/jobs',
      source: 'Company Portal',
      priority: 'Medium',
      appliedDate: addDays(now, -4, 19, 15),
      deadline: addDays(now, 6, 23, 59),
      tags: ['Fintech', 'MongoDB', 'Node.js'],
      notes: 'Submitted tailored backend resume.',
      interviews: [],
      tasks: [
        { title: 'Follow up with campus recruiter if no update by next week', completed: false, dueDate: addDays(now, 5) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Applied', note: 'Submitted application via careers portal', changedAt: addDays(now, -4) },
      ],
    },
    {
      userId,
      company: 'Linear',
      roleTitle: 'Product Engineer (New Grad)',
      status: 'Saved',
      jobType: 'Full-time',
      workMode: 'Remote',
      location: 'Remote (APAC)',
      salaryRange: '$85,000 – $105,000',
      jobUrl: 'https://linear.app/careers',
      source: 'Wellfound',
      priority: 'Medium',
      appliedDate: null,
      deadline: addDays(now, 5, 23, 59),
      tags: ['TypeScript', 'UI/UX', 'Product'],
      notes: 'Need to customize cover letter with keyboard-first Kanban UI examples.',
      interviews: [],
      tasks: [
        { title: 'Draft concise product engineering cover note', completed: false, dueDate: addDays(now, 4) },
        { title: 'Attach HireTrack GitHub link', completed: false, dueDate: addDays(now, 5) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Saved', note: 'Bookmarked role for application', changedAt: addDays(now, -1) },
      ],
    },
    {
      userId,
      company: 'Atlassian',
      roleTitle: 'Software Engineer Intern',
      status: 'Offer',
      jobType: 'Internship',
      workMode: 'Hybrid',
      location: 'Hyderabad, IN',
      salaryRange: '₹90,000 / mo',
      jobUrl: 'https://atlassian.com/company/careers',
      source: 'Campus Placement',
      priority: 'High',
      appliedDate: addDays(now, -28, 10, 0),
      deadline: addDays(now, 9, 17, 0),
      recruiterName: 'Priya Nair',
      recruiterEmail: 'priya.n@atlassian.example',
      tags: ['JavaScript', 'Cloud', 'Offer'],
      notes: 'Received verbal and written internship offer; review joining date options.',
      interviews: [
        {
          roundName: 'Values & Management Interview',
          roundType: 'Behavioral',
          scheduledAt: addDays(now, -12, 15, 0),
          durationMinutes: 45,
          format: 'Video',
          interviewer: 'Siddharth Verma',
          status: 'Completed',
          outcomeNotes: 'Strong alignment on ownership and collaboration.',
        },
      ],
      tasks: [
        { title: 'Respond to offer letter before deadline', completed: false, dueDate: addDays(now, 8) },
      ],
      statusHistory: [
        { fromStatus: null, toStatus: 'Applied', note: 'Campus application', changedAt: addDays(now, -28) },
        { fromStatus: 'Applied', toStatus: 'Interviewing', note: 'Cleared OA and technical rounds', changedAt: addDays(now, -18) },
        { fromStatus: 'Interviewing', toStatus: 'Offer', note: 'Offer extended!', changedAt: addDays(now, -6) },
      ],
    },
    {
      userId,
      company: 'Zomato',
      roleTitle: 'Frontend Developer Intern',
      status: 'Rejected',
      jobType: 'Internship',
      workMode: 'Onsite',
      location: 'Gurugram, IN',
      salaryRange: '₹40,000 / mo',
      source: 'LinkedIn',
      priority: 'Low',
      appliedDate: addDays(now, -22, 13, 0),
      deadline: null,
      tags: ['React', 'CSS'],
      notes: 'Good feedback on UI speed; improve edge-case state handling under time pressure.',
      interviews: [
        {
          roundName: 'Machine Coding Round',
          roundType: 'Technical',
          scheduledAt: addDays(now, -15, 11, 0),
          durationMinutes: 60,
          format: 'Video',
          status: 'Completed',
          outcomeNotes: 'Completed core feature; missed pagination debounce optimization.',
        },
      ],
      tasks: [],
      statusHistory: [
        { fromStatus: null, toStatus: 'Applied', note: 'Applied on LinkedIn', changedAt: addDays(now, -22) },
        { fromStatus: 'Applied', toStatus: 'Interviewing', note: 'Machine coding round', changedAt: addDays(now, -16) },
        { fromStatus: 'Interviewing', toStatus: 'Rejected', note: 'Position filled', changedAt: addDays(now, -10) },
      ],
    },
  ];
}

export async function ensureDemoUserAndData({ reset = false } = {}) {
  const demoEmail = env.demoEmail;
  let demoUser = await User.findOne({ email: demoEmail });

  if (!demoUser) {
    const rawPassword = env.demoPassword || crypto.randomBytes(18).toString('base64url');
    const passwordHash = await User.hashPassword(rawPassword);
    demoUser = await User.create({
      name: DEMO_ACCOUNT.name,
      email: demoEmail,
      passwordHash,
      targetRole: DEMO_ACCOUNT.targetRole,
      isDemo: true,
    });
  }

  const existingCount = await Application.countDocuments({ userId: demoUser._id });
  if (reset || existingCount === 0) {
    if (reset) {
      await Application.deleteMany({ userId: demoUser._id });
    }
    await Application.insertMany(buildDemoApplications(demoUser._id));
  }

  return demoUser;
}
