import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('Dashboard Summary Analytics API', () => {
  it('returns zeroed metrics and empty feeds for a user with no applications', async () => {
    const authRes = await request(app).post('/api/auth/register').send({
      name: 'Empty User',
      email: 'empty-dash@example.com',
      password: 'Password123!',
    });
    const token = authRes.body.data.token;

    const summaryRes = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data.metrics).toEqual({
      totalApplications: 0,
      activePipelineCount: 0,
      upcomingInterviewsCount: 0,
      deadlinesWithin7Days: 0,
      offersCount: 0,
      responseRate: 0,
      openTasksCount: 0,
    });
    expect(summaryRes.body.data.upcomingInterviews).toEqual([]);
    expect(summaryRes.body.data.upcomingDeadlines).toEqual([]);
    expect(summaryRes.body.data.recentActivity).toEqual([]);
  });

  it('computes accurate pipeline metrics, upcoming interviews, deadlines, and open tasks via aggregation', async () => {
    const authRes = await request(app).post('/api/auth/register').send({
      name: 'Metrics User',
      email: 'metrics@example.com',
      password: 'Password123!',
    });
    const token = authRes.body.data.token;

    const app1 = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Alpha Cloud',
        roleTitle: 'Full Stack Intern',
        status: 'Interviewing',
        priority: 'High',
        deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
      });

    const app1Id = app1.body.data.application.id;

    await request(app)
      .post(`/api/applications/${app1Id}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'Technical Screen',
        roundType: 'Technical',
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      });

    await request(app)
      .post(`/api/applications/${app1Id}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'Completed Intro',
        roundType: 'Recruiter Screen',
        status: 'Completed',
        scheduledAt: new Date(Date.now() - 86400000).toISOString(),
      });

    await request(app)
      .post(`/api/applications/${app1Id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Review API docs', completed: false });

    await request(app)
      .post(`/api/applications/${app1Id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Update resume', completed: true });

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Beta Systems',
        roleTitle: 'Backend Engineer',
        status: 'Offer',
        priority: 'High',
      });

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Gamma Labs',
        roleTitle: 'Frontend Intern',
        status: 'Applied',
        deadline: new Date(Date.now() - 86400000).toISOString(),
      });

    const summaryRes = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(summaryRes.status).toBe(200);
    const {
      metrics,
      statusCounts,
      priorityCounts,
      upcomingInterviews,
      pastInterviews,
      upcomingDeadlines,
      recentActivity,
    } = summaryRes.body.data;

    expect(metrics.totalApplications).toBe(3);
    expect(metrics.activePipelineCount).toBe(2);
    expect(metrics.offersCount).toBe(1);
    expect(metrics.upcomingInterviewsCount).toBe(1);
    expect(metrics.deadlinesWithin7Days).toBe(2);
    expect(metrics.responseRate).toBe(67);
    expect(metrics.openTasksCount).toBe(1);
    expect(statusCounts.Interviewing).toBe(1);
    expect(statusCounts.Offer).toBe(1);
    expect(priorityCounts.High).toBe(2);
    expect(upcomingInterviews).toHaveLength(1);
    expect(upcomingInterviews[0].roundName).toBe('Technical Screen');
    expect(pastInterviews).toHaveLength(1);
    expect(pastInterviews[0].roundName).toBe('Completed Intro');
    expect(upcomingDeadlines[0].isOverdue).toBe(true);
    expect(recentActivity.length).toBe(3);
  });
});
