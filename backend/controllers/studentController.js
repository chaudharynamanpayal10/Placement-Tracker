const fs = require('fs');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const PlacementDrive = require('../models/PlacementDrive');
const Company = require('../models/Company');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { verifyPdfSignature } = require('../middleware/uploadMiddleware');
const { removeLocalResume, resolveResumePath } = require('../services/storageService');
const { checkDriveEligibility } = require('../services/eligibilityService');
const { toCsv } = require('../services/csvService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function calculateCompletion(profile) {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.enrollmentNumber),
    Boolean(profile.branch),
    profile.cgpa !== null && profile.cgpa !== undefined,
    profile.tenthPercentage !== null && profile.tenthPercentage !== undefined,
    profile.twelfthPercentage !== null && profile.twelfthPercentage !== undefined,
    Array.isArray(profile.skills) && profile.skills.length > 0,
    Array.isArray(profile.programmingLanguages) && profile.programmingLanguages.length > 0,
    Array.isArray(profile.projects) && profile.projects.length > 0,
    Boolean(profile.linkedInUrl || profile.githubUrl),
    Boolean(profile.resume?.filename),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate(
    'placedCompany',
    'name'
  );
  if (!profile) {
    throw new ApiError(404, 'Student profile not found.');
  }
  res.json({
    success: true,
    profile,
  });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw new ApiError(404, 'Student profile not found.');
  }

  const {
    enrollmentNumber,
    branch,
    currentSemester,
    passingYear,
    cgpa,
    tenthPercentage,
    twelfthPercentage,
    activeBacklogs,
    totalBacklogs,
    skills,
    programmingLanguages,
    projects,
    certifications,
    internships,
    linkedInUrl,
    githubUrl,
  } = req.body;

  if (enrollmentNumber !== undefined) {
    profile.enrollmentNumber = enrollmentNumber ? String(enrollmentNumber).trim().toUpperCase() : undefined;
  }
  if (branch !== undefined) profile.branch = String(branch).trim().toUpperCase();
  if (currentSemester !== undefined) profile.currentSemester = Number(currentSemester);
  if (passingYear !== undefined) profile.passingYear = Number(passingYear);
  if (cgpa !== undefined) profile.cgpa = Number(cgpa);
  if (tenthPercentage !== undefined) profile.tenthPercentage = Number(tenthPercentage);
  if (twelfthPercentage !== undefined) profile.twelfthPercentage = Number(twelfthPercentage);
  if (activeBacklogs !== undefined) profile.activeBacklogs = Number(activeBacklogs);
  if (totalBacklogs !== undefined) profile.totalBacklogs = Number(totalBacklogs);
  if (Array.isArray(skills)) profile.skills = skills;
  if (Array.isArray(programmingLanguages)) profile.programmingLanguages = programmingLanguages;
  if (Array.isArray(projects)) profile.projects = projects;
  if (Array.isArray(certifications)) profile.certifications = certifications;
  if (Array.isArray(internships)) profile.internships = internships;
  if (linkedInUrl !== undefined) profile.linkedInUrl = String(linkedInUrl).trim();
  if (githubUrl !== undefined) profile.githubUrl = String(githubUrl).trim();

  await profile.save();

  res.json({
    success: true,
    message: 'Student profile updated successfully.',
    profile,
  });
});

const uploadMyResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a valid PDF resume file.');
  }

  if (!verifyPdfSignature(req.file.path)) {
    fs.unlinkSync(req.file.path);
    throw new ApiError(400, 'Uploaded file is not a valid PDF document.');
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    fs.unlinkSync(req.file.path);
    throw new ApiError(404, 'Student profile not found.');
  }

  if (profile.resume?.filename) {
    removeLocalResume(profile.resume.filename);
  }

  profile.resume = {
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    storagePath: req.file.filename,
    uploadedAt: new Date(),
  };

  await profile.save();

  res.json({
    success: true,
    message: 'Resume uploaded successfully.',
    resume: profile.resume,
  });
});

const downloadStudentResume = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  const isOwner = req.user._id.toString() === studentId;
  const isStaff = ['officer', 'super_admin'].includes(req.user.role);

  if (!isOwner && !isStaff) {
    throw new ApiError(403, 'You are not authorized to access this resume.');
  }

  const profile = await StudentProfile.findOne({ user: studentId });
  if (!profile || !profile.resume?.filename) {
    throw new ApiError(404, 'Resume not found for this student.');
  }

  const filePath = resolveResumePath(profile.resume.filename);
  if (!filePath) {
    throw new ApiError(404, 'Resume file is missing from storage.');
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${(profile.resume.originalName || 'resume.pdf').replace(/"/g, '')}"`
  );
  fs.createReadStream(filePath).pipe(res);
});

const getStudentDashboard = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate(
    'placedCompany',
    'name'
  );

  const [applications, activeDrives, recentCompanies, recentNotifications] = await Promise.all([
    Application.find({ student: req.user._id }),
    PlacementDrive.find({ status: { $in: ['Active', 'Upcoming'] } })
      .populate('company', 'name logoUrl industry location')
      .sort({ driveDate: 1 })
      .limit(20),
    Company.find().sort({ createdAt: -1 }).limit(5),
    Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
  ]);

  const appliedDriveIds = new Set(applications.map((a) => a.drive.toString()));

  let eligibleCount = 0;
  const upcomingDrives = activeDrives.map((drive) => {
    const existingApp = appliedDriveIds.has(drive._id.toString())
      ? applications.find((a) => a.drive.toString() === drive._id.toString())
      : null;
    const check = checkDriveEligibility(profile, drive, existingApp, {
      checkApplicationWindow: drive.status === 'Active',
    });
    if (drive.status === 'Active' && check.eligible) {
      eligibleCount += 1;
    }
    return {
      ...drive.toObject(),
      isEligible: check.eligible,
    };
  });

  const shortlistedStatuses = ['Shortlisted', 'Assessment Scheduled', 'Interview Scheduled'];
  const statusMap = new Map();
  for (const app of applications) {
    statusMap.set(app.status, (statusMap.get(app.status) || 0) + 1);
  }

  const applicationStatusOverview = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  res.json({
    success: true,
    dashboard: {
      profile,
      profileCompletion: calculateCompletion(profile),
      stats: {
        totalApplied: applications.length,
        eligibleDrives: eligibleCount,
        shortlisted: applications.filter((a) => shortlistedStatuses.includes(a.status)).length,
        selected: applications.filter((a) => a.status === 'Selected').length,
      },
      upcomingDrives: upcomingDrives.slice(0, 6),
      recentCompanies,
      applicationStatusOverview,
      recentNotifications,
    },
  });
});

function buildStudentFilterQuery(queryParams) {
  const filter = {};
  if (queryParams.branch) {
    filter.branch = String(queryParams.branch).trim().toUpperCase();
  }
  if (queryParams.minCgpa !== undefined && queryParams.minCgpa !== '') {
    filter.cgpa = { $gte: Number(queryParams.minCgpa) };
  }
  if (queryParams.placed === 'true') filter.isPlaced = true;
  if (queryParams.placed === 'false') filter.isPlaced = false;
  return filter;
}

const getAllStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const filter = buildStudentFilterQuery(req.query);

  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    const matchedUsers = await User.find({
      role: 'student',
      $or: [{ name: regex }, { email: regex }],
    }).select('_id');
    const userIds = matchedUsers.map((u) => u._id);
    filter.$or = [{ rollNumber: regex }, { user: { $in: userIds } }];
  }

  const [students, total] = await Promise.all([
    StudentProfile.find(filter)
      .populate('user', 'name email phone isActive createdAt')
      .populate('placedCompany', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    StudentProfile.countDocuments(filter),
  ]);

  res.json({
    success: true,
    students,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const exportStudentsCsv = asyncHandler(async (req, res) => {
  const filter = buildStudentFilterQuery(req.query);
  const students = await StudentProfile.find(filter)
    .populate('user', 'name email phone')
    .populate('placedCompany', 'name')
    .sort({ branch: 1, rollNumber: 1 });

  const headers = [
    { key: 'rollNumber', label: 'Roll Number' },
    { key: 'name', label: 'Student Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'branch', label: 'Branch' },
    { key: 'passingYear', label: 'Passing Year' },
    { key: 'cgpa', label: 'CGPA' },
    { key: 'tenth', label: '10th %' },
    { key: 'twelfth', label: '12th %' },
    { key: 'activeBacklogs', label: 'Active Backlogs' },
    { key: 'isPlaced', label: 'Placed' },
    { key: 'placedCompany', label: 'Placed Company' },
    { key: 'packageLPA', label: 'Package (LPA)' },
  ];

  const rows = students.map((s) => ({
    rollNumber: s.rollNumber,
    name: s.user?.name || '',
    email: s.user?.email || '',
    phone: s.user?.phone || '',
    branch: s.branch,
    passingYear: s.passingYear,
    cgpa: s.cgpa ?? '',
    tenth: s.tenthPercentage ?? '',
    twelfth: s.twelfthPercentage ?? '',
    activeBacklogs: s.activeBacklogs ?? 0,
    isPlaced: s.isPlaced ? 'Yes' : 'No',
    placedCompany: s.placedCompany?.name || '',
    packageLPA: s.placedPackageLPA ?? '',
  }));

  const csvContent = toCsv(headers, rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="placement-students-report.csv"');
  res.send(csvContent);
});

const toggleStudentAccountStatus = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const targetUser = await User.findById(studentId);
  if (!targetUser || targetUser.role !== 'student') {
    throw new ApiError(404, 'Student account not found.');
  }

  targetUser.isActive = Boolean(req.body.isActive);
  await targetUser.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: `Student account ${targetUser.isActive ? 'activated' : 'suspended'}.`,
    isActive: targetUser.isActive,
  });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  downloadStudentResume,
  getStudentDashboard,
  getAllStudents,
  exportStudentsCsv,
  toggleStudentAccountStatus,
};
