const PlacementDrive = require('../models/PlacementDrive');
const Company = require('../models/Company');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const { checkDriveEligibility } = require('../services/eligibilityService');
const { createBulkNotifications } = require('../services/notificationService');
const { logActivity } = require('../services/auditService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getDrives = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

  let sortOption = { createdAt: -1 };
  if (req.query.sort === '-packageCTC') sortOption = { packageCTC: -1 };
  if (req.query.sort === 'applicationDeadline') sortOption = { applicationDeadline: 1 };

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    const matchedCompanies = await Company.find({ name: regex }).select('_id');
    filter.$or = [
      { jobRole: regex },
      { jobLocation: regex },
      { requiredSkills: regex },
      { company: { $in: matchedCompanies.map((c) => c._id) } },
    ];
  }

  const [drives, total] = await Promise.all([
    PlacementDrive.find(filter)
      .populate('company', 'name logoUrl industry location website')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit),
    PlacementDrive.countDocuments(filter),
  ]);

  let enrichedDrives = drives;
  if (req.user.role === 'student') {
    const [profile, applications] = await Promise.all([
      StudentProfile.findOne({ user: req.user._id }),
      Application.find({ student: req.user._id, drive: { $in: drives.map((d) => d._id) } }),
    ]);
    const appMap = new Map(applications.map((a) => [a.drive.toString(), a]));
    enrichedDrives = drives.map((drive) => {
      const existingApp = appMap.get(drive._id.toString()) || null;
      const elig = checkDriveEligibility(profile, drive, existingApp);
      return {
        ...drive.toObject(),
        isEligible: elig.eligible,
        alreadyApplied: elig.alreadyApplied,
        applicationStatus: elig.applicationStatus,
      };
    });
  }

  res.json({
    success: true,
    drives: enrichedDrives,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const getDriveById = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findById(req.params.id).populate(
    'company',
    'name logoUrl industry location website description'
  );
  if (!drive) {
    throw new ApiError(404, 'Placement drive not found.');
  }
  res.json({
    success: true,
    drive,
  });
});

const createDrive = asyncHandler(async (req, res) => {
  const {
    company: companyId,
    jobRole,
    jobDescription,
    jobLocation,
    packageCTC,
    eligibility,
    requiredSkills,
    applicationDeadline,
    driveDate,
    selectionProcess,
    vacancies,
    status,
  } = req.body;

  const company = await Company.findById(companyId);
  if (!company) {
    throw new ApiError(404, 'Selected company not found.');
  }

  const drive = await PlacementDrive.create({
    company: companyId,
    jobRole,
    jobDescription,
    jobLocation,
    packageCTC,
    eligibility,
    requiredSkills,
    applicationDeadline,
    driveDate,
    selectionProcess,
    vacancies,
    status,
    createdBy: req.user._id,
  });

  // Notify students in eligible branches
  const branches = (drive.eligibility?.eligibleBranches || []).map((b) => b.toUpperCase());
  const studentProfiles = await StudentProfile.find(
    branches.length > 0 ? { branch: { $in: branches } } : {}
  ).select('user');

  await createBulkNotifications(
    studentProfiles.map((sp) => sp.user),
    {
      title: `New Drive: ${company.name} — ${drive.jobRole}`,
      message: `${company.name} is hiring for ${drive.jobRole} (${drive.packageCTC} LPA). Check your eligibility and apply before ${new Date(
        drive.applicationDeadline
      ).toLocaleDateString()}.`,
      type: 'drive',
      relatedId: drive._id,
      relatedModel: 'PlacementDrive',
    }
  );

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CREATE_DRIVE',
    targetModel: 'PlacementDrive',
    targetId: drive._id,
    details: { company: company.name, jobRole: drive.jobRole },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Placement drive created successfully.',
    drive,
  });
});

const updateDrive = asyncHandler(async (req, res) => {
  const {
    company,
    jobRole,
    jobDescription,
    jobLocation,
    packageCTC,
    eligibility,
    requiredSkills,
    applicationDeadline,
    driveDate,
    selectionProcess,
    vacancies,
    status,
  } = req.body;

  const drive = await PlacementDrive.findByIdAndUpdate(
    req.params.id,
    {
      company,
      jobRole,
      jobDescription,
      jobLocation,
      packageCTC,
      eligibility,
      requiredSkills,
      applicationDeadline,
      driveDate,
      selectionProcess,
      vacancies,
      status,
    },
    {
      new: true,
      runValidators: true,
    }
  );
  if (!drive) {
    throw new ApiError(404, 'Placement drive not found.');
  }

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'UPDATE_DRIVE',
    targetModel: 'PlacementDrive',
    targetId: drive._id,
    details: { jobRole: drive.jobRole, status: drive.status },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Placement drive updated.',
    drive,
  });
});

const deleteDrive = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findById(req.params.id);
  if (!drive) {
    throw new ApiError(404, 'Placement drive not found.');
  }

  await Application.deleteMany({ drive: drive._id });
  await drive.deleteOne();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DELETE_DRIVE',
    targetModel: 'PlacementDrive',
    targetId: drive._id,
    details: { jobRole: drive.jobRole },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Placement drive and linked applications deleted.',
  });
});

const checkDriveEligibilityController = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findById(req.params.id);
  if (!drive) {
    throw new ApiError(404, 'Placement drive not found.');
  }

  const [profile, existingApp] = await Promise.all([
    StudentProfile.findOne({ user: req.user._id }),
    Application.findOne({ student: req.user._id, drive: drive._id }),
  ]);

  const result = checkDriveEligibility(profile, drive, existingApp);

  res.json({
    success: true,
    ...result,
  });
});

module.exports = {
  getDrives,
  getDriveById,
  createDrive,
  updateDrive,
  deleteDrive,
  checkDriveEligibilityController,
};
