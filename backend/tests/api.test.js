process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_for_integration_suite';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('../utils/seed');
const app = require('../app');

let server;
let baseUrl;
let studentToken;
let officerToken;
let superAdminToken;
let createdCompanyId;
let eligibleDriveId;
let ineligibleDriveId;
let expiredDriveId;
let createdApplicationId;

async function apiReq(path, { method = 'GET', token, body, isFormData = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, headers: res.headers };
}

describe('Placement Tracker REST API End-to-End Tests', () => {
  before(async () => {
    await connectDB();
    await seedDatabase({ silent: true });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  it('1. Registers a new student and rejects duplicate email / roll number', async () => {
    const res = await apiReq('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Student',
        email: 'newstudent@college.edu',
        password: 'Password123',
        phone: '9876543210',
        rollNumber: '22CSE999',
        branch: 'CSE',
        currentSemester: 6,
        passingYear: 2027,
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.user.role, 'student');
    assert.ok(res.data.token);

    const dupEmail = await apiReq('/auth/register', {
      method: 'POST',
      body: {
        name: 'Dup Email',
        email: 'newstudent@college.edu',
        password: 'Password123',
        phone: '9876543211',
        rollNumber: '22CSE998',
        branch: 'CSE',
        currentSemester: 6,
        passingYear: 2027,
      },
    });
    assert.equal(dupEmail.status, 409);

    const dupRoll = await apiReq('/auth/register', {
      method: 'POST',
      body: {
        name: 'Dup Roll',
        email: 'other@college.edu',
        password: 'Password123',
        phone: '9876543212',
        rollNumber: '22CSE999',
        branch: 'CSE',
        currentSemester: 6,
        passingYear: 2027,
      },
    });
    assert.equal(dupRoll.status, 409);
  });

  it('2. Logs in seeded accounts and rejects wrong passwords', async () => {
    const badLogin = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'student@placementtracker.demo', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const stu = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'student@placementtracker.demo', password: 'Student@1234' },
    });
    assert.equal(stu.status, 200);
    studentToken = stu.data.token;

    const off = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'officer@placementtracker.demo', password: 'Officer@1234' },
    });
    assert.equal(off.status, 200);
    officerToken = off.data.token;

    const sa = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'superadmin@placementtracker.demo', password: 'Admin@1234' },
    });
    assert.equal(sa.status, 200);
    superAdminToken = sa.data.token;
  });

  it('3. Updates student profile and validates PDF resume upload + private download', async () => {
    const upd = await apiReq('/students/profile', {
      method: 'PUT',
      token: studentToken,
      body: {
        cgpa: 8.75,
        tenthPercentage: 91,
        twelfthPercentage: 88,
        activeBacklogs: 0,
        totalBacklogs: 0,
        skills: ['React', 'Node.js', 'MongoDB'],
      },
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.data.profile.cgpa, 8.75);

    // Reject non-PDF upload
    const badForm = new FormData();
    badForm.append('resume', new Blob(['not a pdf'], { type: 'text/plain' }), 'evil.txt');
    const badUpload = await apiReq('/students/resume', {
      method: 'POST',
      token: studentToken,
      body: badForm,
      isFormData: true,
    });
    assert.equal(badUpload.status, 400);

    // Accept genuine PDF signature
    const pdfForm = new FormData();
    pdfForm.append('resume', new Blob(['%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF'], { type: 'application/pdf' }), 'aarav_resume.pdf');
    const goodUpload = await apiReq('/students/resume', {
      method: 'POST',
      token: studentToken,
      body: pdfForm,
      isFormData: true,
    });
    assert.equal(goodUpload.status, 200);
    assert.ok(goodUpload.data.resume.filename.endsWith('.pdf'));

    const meRes = await apiReq('/auth/me', { token: studentToken });
    const studentId = meRes.data.user._id;

    // Owner can download
    const dlRes = await fetch(`${baseUrl}/students/resume/${studentId}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(dlRes.status, 200);
  });

  it('4. Blocks students from administrative endpoints (RBAC enforcement)', async () => {
    const compCreate = await apiReq('/companies', {
      method: 'POST',
      token: studentToken,
      body: { name: 'HackCorp', industry: 'IT', location: 'Remote', description: 'Test' },
    });
    assert.equal(compCreate.status, 403);

    const analytics = await apiReq('/analytics/overview', { token: studentToken });
    assert.equal(analytics.status, 403);

    const superAdmin = await apiReq('/admin/users', { token: officerToken });
    assert.equal(superAdmin.status, 403);
  });

  it('5. Officer creates company and drives; eligibility engine validates criteria', async () => {
    const comp = await apiReq('/companies', {
      method: 'POST',
      token: officerToken,
      body: {
        name: 'QuantumBridge Tech',
        industry: 'Software & IT',
        location: 'Bengaluru',
        description: 'Distributed systems engineering.',
      },
    });
    assert.equal(comp.status, 201);
    createdCompanyId = comp.data.company._id;

    const futureDate = new Date(Date.now() + 10 * 86400000).toISOString();
    const pastDate = new Date(Date.now() - 2 * 86400000).toISOString();

    const drv1 = await apiReq('/drives', {
      method: 'POST',
      token: officerToken,
      body: {
        company: createdCompanyId,
        jobRole: 'Platform Engineer',
        jobDescription: 'Build platform tooling.',
        jobLocation: 'Bengaluru',
        packageCTC: 15,
        eligibility: {
          minCgpa: 7.5,
          eligibleBranches: ['CSE', 'IT'],
          maxBacklogs: 0,
          minTenthPercentage: 70,
          minTwelfthPercentage: 70,
          passingYear: 2027,
        },
        applicationDeadline: futureDate,
        driveDate: futureDate,
        vacancies: 4,
        status: 'Active',
      },
    });
    assert.equal(drv1.status, 201);
    eligibleDriveId = drv1.data.drive._id;

    const drv2 = await apiReq('/drives', {
      method: 'POST',
      token: officerToken,
      body: {
        company: createdCompanyId,
        jobRole: 'High Cutoff Architect',
        jobDescription: 'Strict cutoff.',
        jobLocation: 'Bengaluru',
        packageCTC: 25,
        eligibility: {
          minCgpa: 9.5,
          eligibleBranches: ['ECE'],
          maxBacklogs: 0,
          minTenthPercentage: 95,
          minTwelfthPercentage: 95,
          passingYear: 2027,
        },
        applicationDeadline: futureDate,
        driveDate: futureDate,
        vacancies: 1,
        status: 'Active',
      },
    });
    assert.equal(drv2.status, 201);
    ineligibleDriveId = drv2.data.drive._id;

    const drv3 = await apiReq('/drives', {
      method: 'POST',
      token: officerToken,
      body: {
        company: createdCompanyId,
        jobRole: 'Expired Role',
        jobDescription: 'Past deadline.',
        jobLocation: 'Bengaluru',
        packageCTC: 10,
        eligibility: {
          minCgpa: 6.0,
          eligibleBranches: ['CSE'],
          maxBacklogs: 0,
          minTenthPercentage: 60,
          minTwelfthPercentage: 60,
          passingYear: 2027,
        },
        applicationDeadline: pastDate,
        driveDate: futureDate,
        vacancies: 2,
        status: 'Active',
      },
    });
    assert.equal(drv3.status, 201);
    expiredDriveId = drv3.data.drive._id;

    const eligOk = await apiReq(`/drives/${eligibleDriveId}/eligibility`, { token: studentToken });
    assert.equal(eligOk.data.eligible, true);

    const eligNo = await apiReq(`/drives/${ineligibleDriveId}/eligibility`, { token: studentToken });
    assert.equal(eligNo.data.eligible, false);
    assert.ok(eligNo.data.reasons.length >= 2);
  });

  it('6. Allows eligible application, blocks ineligible/duplicate/expired, updates status & notifications', async () => {
    const applyOk = await apiReq(`/applications/${eligibleDriveId}`, {
      method: 'POST',
      token: studentToken,
    });
    assert.equal(applyOk.status, 201);
    createdApplicationId = applyOk.data.application._id;

    const dupApply = await apiReq(`/applications/${eligibleDriveId}`, {
      method: 'POST',
      token: studentToken,
    });
    assert.equal(dupApply.status, 409);

    const applyIneligible = await apiReq(`/applications/${ineligibleDriveId}`, {
      method: 'POST',
      token: studentToken,
    });
    assert.equal(applyIneligible.status, 400);

    const applyExpired = await apiReq(`/applications/${expiredDriveId}`, {
      method: 'POST',
      token: studentToken,
    });
    assert.equal(applyExpired.status, 400);

    // Officer updates status -> generates notification & timeline entry
    const statusUpd = await apiReq(`/applications/${createdApplicationId}/status`, {
      method: 'PATCH',
      token: officerToken,
      body: { status: 'Shortlisted', remarks: 'Cleared resume screening.' },
    });
    assert.equal(statusUpd.status, 200);
    assert.equal(statusUpd.data.application.status, 'Shortlisted');
    assert.equal(statusUpd.data.application.statusHistory.length, 2);

    const notifs = await apiReq('/notifications', { token: studentToken });
    assert.equal(notifs.status, 200);
    assert.ok(notifs.data.notifications.length > 0);
  });

  it('7. Serves real dynamic analytics, CSV export, and Super Admin governance', async () => {
    const dash = await apiReq('/students/dashboard', { token: studentToken });
    assert.equal(dash.status, 200);
    assert.ok(dash.data.dashboard.stats.totalApplied >= 1);

    const overview = await apiReq('/analytics/overview', { token: officerToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.overview.totalStudents >= 16);

    const csv = await apiReq('/students/export/csv', { token: officerToken });
    assert.equal(csv.status, 200);
    assert.ok(csv.data.includes('Roll Number,Student Name'));

    const dept = await apiReq('/admin/departments', {
      method: 'POST',
      token: superAdminToken,
      body: { code: 'CHEM', name: 'Chemical Engineering' },
    });
    assert.equal(dept.status, 201);

    const logs = await apiReq('/admin/activity-logs', { token: superAdminToken });
    assert.equal(logs.status, 200);
    assert.ok(logs.data.logs.length > 0);
  });

  it('8. Enriches /api/drives for students, toggles student account status, and supports password change', async () => {
    const drivesRes = await apiReq('/drives', { token: studentToken });
    assert.equal(drivesRes.status, 200);
    const enriched = drivesRes.data.drives.find((d) => d._id === eligibleDriveId);
    assert.equal(enriched.alreadyApplied, true);

    const meRes = await apiReq('/auth/me', { token: studentToken });
    const stuId = meRes.data.user._id;

    const suspendRes = await apiReq(`/students/${stuId}/status`, {
      method: 'PATCH',
      token: officerToken,
      body: { isActive: false },
    });
    assert.equal(suspendRes.status, 200);
    assert.equal(suspendRes.data.isActive, false);

    const reactivateRes = await apiReq(`/students/${stuId}/status`, {
      method: 'PATCH',
      token: officerToken,
      body: { isActive: true },
    });
    assert.equal(reactivateRes.status, 200);
    assert.equal(reactivateRes.data.isActive, true);

    const pwRes = await apiReq('/auth/change-password', {
      method: 'PATCH',
      token: studentToken,
      body: { currentPassword: 'Student@1234', newPassword: 'Student@New123' },
    });
    assert.equal(pwRes.status, 200);
    assert.ok(pwRes.data.token);

    const newMe = await apiReq('/auth/me', { token: pwRes.data.token });
    assert.equal(newMe.status, 200);
  });
});
