import {
  APPLICATION_STATUSES,
  PRIORITIES,
} from '../constants/application.js';
import { Application } from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const INTERVIEW_PROJECTION = {
  _id: 0,
  id: { $toString: '$interviews._id' },
  applicationId: { $toString: '$_id' },
  company: 1,
  roleTitle: 1,
  applicationStatus: '$status',
  roundName: '$interviews.roundName',
  roundType: '$interviews.roundType',
  scheduledAt: '$interviews.scheduledAt',
  durationMinutes: '$interviews.durationMinutes',
  format: '$interviews.format',
  meetingLink: '$interviews.meetingLink',
  interviewer: '$interviews.interviewer',
  status: '$interviews.status',
  prepNotes: '$interviews.prepNotes',
  outcomeNotes: '$interviews.outcomeNotes',
};

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  const [aggregated] = await Application.aggregate([
    { $match: { userId: req.user._id } },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalApplications: { $sum: 1 },
              submittedCount: {
                $sum: { $cond: [{ $ne: ['$status', 'Saved'] }, 1, 0] },
              },
              respondedCount: {
                $sum: {
                  $cond: [
                    { $in: ['$status', ['Assessment', 'Interviewing', 'Offer']] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        openTasks: [
          { $unwind: '$tasks' },
          { $match: { 'tasks.completed': false } },
          { $count: 'count' },
        ],
        upcomingInterviews: [
          { $unwind: '$interviews' },
          {
            $match: {
              'interviews.status': 'Scheduled',
              'interviews.scheduledAt': { $gte: twoHoursAgo },
            },
          },
          { $sort: { 'interviews.scheduledAt': 1 } },
          { $project: INTERVIEW_PROJECTION },
        ],
        pastInterviews: [
          { $unwind: '$interviews' },
          {
            $match: {
              $or: [
                { 'interviews.status': { $ne: 'Scheduled' } },
                { 'interviews.scheduledAt': { $lt: twoHoursAgo } },
              ],
            },
          },
          { $sort: { 'interviews.scheduledAt': -1 } },
          { $limit: 15 },
          { $project: INTERVIEW_PROJECTION },
        ],
        upcomingDeadlines: [
          {
            $match: {
              deadline: { $ne: null },
              status: { $nin: ['Rejected', 'Withdrawn'] },
            },
          },
          { $sort: { deadline: 1 } },
          {
            $project: {
              _id: 0,
              applicationId: { $toString: '$_id' },
              company: 1,
              roleTitle: 1,
              status: 1,
              priority: 1,
              deadline: 1,
              isOverdue: { $lt: ['$deadline', now] },
              dueSoon: {
                $and: [
                  { $gte: ['$deadline', now] },
                  { $lte: ['$deadline', sevenDaysFromNow] },
                ],
              },
            },
          },
        ],
        recentActivity: [
          { $unwind: '$statusHistory' },
          { $sort: { 'statusHistory.changedAt': -1 } },
          { $limit: 10 },
          {
            $project: {
              _id: 0,
              id: { $toString: '$statusHistory._id' },
              applicationId: { $toString: '$_id' },
              company: 1,
              roleTitle: 1,
              fromStatus: '$statusHistory.fromStatus',
              toStatus: '$statusHistory.toStatus',
              note: '$statusHistory.note',
              changedAt: '$statusHistory.changedAt',
            },
          },
        ],
      },
    },
  ]);

  const statusCounts = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0])
  );
  for (const row of aggregated?.byStatus || []) {
    if (statusCounts[row._id] !== undefined) {
      statusCounts[row._id] = row.count;
    }
  }

  const priorityCounts = Object.fromEntries(
    PRIORITIES.map((priority) => [priority, 0])
  );
  for (const row of aggregated?.byPriority || []) {
    if (priorityCounts[row._id] !== undefined) {
      priorityCounts[row._id] = row.count;
    }
  }

  const totals = aggregated?.totals?.[0] || {
    totalApplications: 0,
    submittedCount: 0,
    respondedCount: 0,
  };
  const openTasksCount = aggregated?.openTasks?.[0]?.count || 0;
  const upcomingInterviews = aggregated?.upcomingInterviews || [];
  const pastInterviews = aggregated?.pastInterviews || [];
  const upcomingDeadlines = aggregated?.upcomingDeadlines || [];
  const recentActivity = aggregated?.recentActivity || [];

  const activePipelineCount =
    statusCounts.Saved +
    statusCounts.Applied +
    statusCounts.Assessment +
    statusCounts.Interviewing;

  const responseRate =
    totals.submittedCount > 0
      ? Math.round((totals.respondedCount / totals.submittedCount) * 100)
      : 0;

  const deadlinesWithin7Days = upcomingDeadlines.filter(
    (item) => item.isOverdue || item.dueSoon
  ).length;

  res.json({
    success: true,
    data: {
      metrics: {
        totalApplications: totals.totalApplications,
        activePipelineCount,
        upcomingInterviewsCount: upcomingInterviews.length,
        deadlinesWithin7Days,
        offersCount: statusCounts.Offer,
        responseRate,
        openTasksCount,
      },
      statusCounts,
      priorityCounts,
      upcomingInterviews,
      pastInterviews,
      upcomingDeadlines,
      recentActivity,
    },
  });
});
