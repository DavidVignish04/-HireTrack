import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

async function createAuthenticatedUser(email = 'user@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test Candidate',
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
}

describe('Applications CRUD, Partial Updates, Interviews, Tasks & Validation', () => {
  it('supports full application lifecycle, status history, filtering, sorting, and deletion', async () => {
    const token = await createAuthenticatedUser();

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Frigga Cloud',
        roleTitle: 'Software Developer Intern',
        status: 'Saved',
        jobType: 'Internship',
        priority: 'High',
        workMode: 'Remote',
        location: 'Bengaluru',
        jobUrl: 'https://friggacloud.example/jobs/intern',
        tags: ['MERN', 'React', 'MERN'],
      });

    expect(createRes.status).toBe(201);
    const created = createRes.body.data.application;
    expect(created.company).toBe('Frigga Cloud');
    expect(created.tags).toEqual(['MERN', 'React']);
    expect(created.statusHistory).toHaveLength(1);
    expect(created.appliedDate).toBeNull();

    // Transition status to Interviewing -> appends statusHistory & sets appliedDate
    const stageRes = await request(app)
      .patch(`/api/applications/${created.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Interviewing', note: 'Moved to technical round' });

    expect(stageRes.status).toBe(200);
    expect(stageRes.body.data.application.status).toBe('Interviewing');
    expect(stageRes.body.data.application.appliedDate).not.toBeNull();
    expect(stageRes.body.data.application.statusHistory).toHaveLength(2);

    // Add second app for sorting/filtering verification (including regex special chars)
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Alpha (C++) Systems',
        roleTitle: 'Backend Developer',
        status: 'Applied',
        jobType: 'Full-time',
        priority: 'Medium',
        workMode: 'Onsite',
      });

    // Search, jobType filter, and sorting
    const filterRes = await request(app)
      .get('/api/applications?search=Frigga&status=Interviewing&workMode=Remote&jobType=Internship')
      .set('Authorization', `Bearer ${token}`);
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.applications).toHaveLength(1);

    const specialSearchRes = await request(app)
      .get('/api/applications?search=(C%2B%2B)')
      .set('Authorization', `Bearer ${token}`);
    expect(specialSearchRes.status).toBe(200);
    expect(specialSearchRes.body.data.applications).toHaveLength(1);

    const sortedAsc = await request(app)
      .get('/api/applications?sortBy=company&sortOrder=asc')
      .set('Authorization', `Bearer ${token}`);
    expect(sortedAsc.status).toBe(200);
    expect(sortedAsc.body.data.applications[0].company).toBe('Alpha (C++) Systems');
    expect(sortedAsc.body.data.applications[1].company).toBe('Frigga Cloud');

    // Delete
    const deleteRes = await request(app)
      .delete(`/api/applications/${created.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app)
      .get(`/api/applications/${created.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDelete.status).toBe(404);
  });

  it('preserves omitted fields and appliedDate on partial PUT/PATCH updates and allows intentional clearing', async () => {
    const token = await createAuthenticatedUser('partial@example.com');
    const explicitAppliedDate = '2026-12-01T12:00:00.000Z';
    const explicitDeadline = '2026-12-25T23:59:00.000Z';

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Vercel',
        roleTitle: 'Frontend Engineer',
        status: 'Applied',
        jobType: 'Internship',
        workMode: 'Remote',
        location: 'San Francisco',
        salaryRange: '$55/hr',
        jobUrl: 'https://vercel.com/careers',
        source: 'Referral',
        priority: 'High',
        appliedDate: explicitAppliedDate,
        deadline: explicitDeadline,
        tags: ['Next.js', 'React'],
        notes: 'Initial notes',
      });

    expect(createRes.status).toBe(201);
    const appId = createRes.body.data.application.id;

    // Partial PATCH updating only notes must not overwrite jobType, priority, location, tags, or appliedDate
    const patchNotesRes = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: 'Followed up with recruiter' });

    expect(patchNotesRes.status).toBe(200);
    const afterNotes = patchNotesRes.body.data.application;
    expect(afterNotes.notes).toBe('Followed up with recruiter');
    expect(afterNotes.jobType).toBe('Internship');
    expect(afterNotes.workMode).toBe('Remote');
    expect(afterNotes.priority).toBe('High');
    expect(afterNotes.location).toBe('San Francisco');
    expect(afterNotes.tags).toEqual(['Next.js', 'React']);
    expect(afterNotes.appliedDate).toBe(explicitAppliedDate);
    expect(afterNotes.deadline).toBe(explicitDeadline);

    // Partial PUT transitioning status must preserve appliedDate and existing metadata
    const putStageRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Interviewing', statusNote: 'Invited to technical screen' });

    expect(putStageRes.status).toBe(200);
    const afterStage = putStageRes.body.data.application;
    expect(afterStage.status).toBe('Interviewing');
    expect(afterStage.appliedDate).toBe(explicitAppliedDate);
    expect(afterStage.priority).toBe('High');
    expect(afterStage.statusHistory).toHaveLength(2);

    // Intentional clearing works via null / empty string
    const clearRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ appliedDate: null, deadline: '', jobUrl: '', notes: '' });

    expect(clearRes.status).toBe(200);
    const cleared = clearRes.body.data.application;
    expect(cleared.appliedDate).toBeNull();
    expect(cleared.deadline).toBeNull();
    expect(cleared.jobUrl).toBe('');
    expect(cleared.notes).toBe('');
  });

  it('rejects empty, whitespace-only, and invalid inputs and enforces ownership isolation', async () => {
    const ownerToken = await createAuthenticatedUser('owner@example.com');
    const otherToken = await createAuthenticatedUser('other@example.com');

    const invalidCreate = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        company: '   ',
        roleTitle: 'Engineer',
        jobUrl: 'ftp://invalid-url',
      });
    expect(invalidCreate.status).toBe(400);
    expect(invalidCreate.body.error.code).toBe('VALIDATION_ERROR');

    const badIdRes = await request(app)
      .get('/api/applications/not-a-valid-object-id')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(badIdRes.status).toBe(400);

    const createdRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        company: 'Acme Corp',
        roleTitle: 'Full Stack Engineer',
        status: 'Applied',
      });
    const appId = createdRes.body.data.application.id;

    // Empty update payloads and whitespace required fields must be rejected
    const emptyPut = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({});
    expect(emptyPut.status).toBe(400);
    expect(emptyPut.body.error.code).toBe('VALIDATION_ERROR');

    const blankCompanyPatch = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ company: '   ' });
    expect(blankCompanyPatch.status).toBe(400);
    expect(blankCompanyPatch.body.error.code).toBe('VALIDATION_ERROR');

    const blankRolePatch = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ roleTitle: '' });
    expect(blankRolePatch.status).toBe(400);

    // Another user cannot view, edit, or delete owner's application or subdocuments
    const foreignGet = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(foreignGet.status).toBe(404);

    const foreignPatch = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ notes: 'Hacked' });
    expect(foreignPatch.status).toBe(404);

    const foreignAddInterview = await request(app)
      .post(`/api/applications/${appId}/interviews`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        roundName: 'Unauthorized Round',
        scheduledAt: new Date().toISOString(),
      });
    expect(foreignAddInterview.status).toBe(404);

    const foreignDelete = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(foreignDelete.status).toBe(404);
  });

  it('preserves omitted fields on interview and task partial updates and rejects empty updates', async () => {
    const token = await createAuthenticatedUser('rounds@example.com');
    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Postman',
        roleTitle: 'Backend Intern',
        status: 'Interviewing',
      });
    const appId = createRes.body.data.application.id;

    const addRound = await request(app)
      .post(`/api/applications/${appId}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'System Design Round',
        roundType: 'System Design',
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        durationMinutes: 60,
        format: 'Onsite',
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        interviewer: 'Jane Doe',
        prepNotes: 'Review distributed caching',
      });

    expect(addRound.status).toBe(201);
    const interviewId = addRound.body.data.application.interviews[0]._id;

    // Empty interview patch rejected
    const emptyInterviewPatch = await request(app)
      .patch(`/api/applications/${appId}/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(emptyInterviewPatch.status).toBe(400);

    // Partial interview patch preserves roundType, durationMinutes, format, meetingLink, interviewer, prepNotes
    const completeRound = await request(app)
      .patch(`/api/applications/${appId}/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed', outcomeNotes: 'Went well!' });
    expect(completeRound.status).toBe(200);
    const updatedRound = completeRound.body.data.application.interviews[0];
    expect(updatedRound.status).toBe('Completed');
    expect(updatedRound.outcomeNotes).toBe('Went well!');
    expect(updatedRound.roundName).toBe('System Design Round');
    expect(updatedRound.roundType).toBe('System Design');
    expect(updatedRound.durationMinutes).toBe(60);
    expect(updatedRound.format).toBe('Onsite');
    expect(updatedRound.meetingLink).toBe('https://meet.google.com/abc-defg-hij');
    expect(updatedRound.interviewer).toBe('Jane Doe');
    expect(updatedRound.prepNotes).toBe('Review distributed caching');

    const dueDate = '2026-12-20T12:00:00.000Z';
    const addTask = await request(app)
      .post(`/api/applications/${appId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Send thank-you note', dueDate });
    expect(addTask.status).toBe(201);
    const taskId = addTask.body.data.application.tasks[0]._id;

    // Empty task patch rejected
    const emptyTaskPatch = await request(app)
      .patch(`/api/applications/${appId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(emptyTaskPatch.status).toBe(400);

    // Partial task patch preserves title and dueDate
    const toggleTask = await request(app)
      .patch(`/api/applications/${appId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ completed: true });
    expect(toggleTask.status).toBe(200);
    expect(toggleTask.body.data.application.tasks[0].completed).toBe(true);
    expect(toggleTask.body.data.application.tasks[0].title).toBe('Send thank-you note');
    expect(toggleTask.body.data.application.tasks[0].dueDate).toBe(dueDate);

    // Intentional clearing of task dueDate works
    const clearDueDate = await request(app)
      .patch(`/api/applications/${appId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ dueDate: null });
    expect(clearDueDate.status).toBe(200);
    expect(clearDueDate.body.data.application.tasks[0].dueDate).toBeNull();
    expect(clearDueDate.body.data.application.tasks[0].completed).toBe(true);

    const removeTask = await request(app)
      .delete(`/api/applications/${appId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(removeTask.status).toBe(200);
    expect(removeTask.body.data.application.tasks).toHaveLength(0);
  });

  it('enforces bounded limits on embedded interviews and tasks', async () => {
    const token = await createAuthenticatedUser('limits@example.com');
    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Scale Corp',
        roleTitle: 'Platform Intern',
        status: 'Interviewing',
      });
    const appId = createRes.body.data.application.id;

    for (let i = 0; i < 25; i += 1) {
      const res = await request(app)
        .post(`/api/applications/${appId}/interviews`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          roundName: `Round ${i + 1}`,
          scheduledAt: new Date(Date.now() + (i + 1) * 3600000).toISOString(),
        });
      expect(res.status).toBe(201);
    }

    const overLimitInterview = await request(app)
      .post(`/api/applications/${appId}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'Round 26',
        scheduledAt: new Date(Date.now() + 30 * 3600000).toISOString(),
      });
    expect(overLimitInterview.status).toBe(400);
    expect(overLimitInterview.body.error.code).toBe('LIMIT_EXCEEDED');
  });
});
