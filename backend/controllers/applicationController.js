const Application = require('../models/Application');
const PlacementDrive = require('../models/PlacementDrive');
const StudentProfile = require('../models/StudentProfile');
const SystemSetting = require('../models/SystemSetting');
const { checkDriveEligibility } = require('../services/eligibilityService');
const { createNotification } = require('../services/notificationService');
const { logActivity } = require('../services/auditService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const applyToDrive = asyncHandler(async (req, res) => {
  const { driveId } = req.params;

  const drive = await PlacementDrive.findById(driveId).populate('company', 'name');
  if (!drive) {
    throw new ApiError(404, 'Placement drive not found.');
  }

  const [profile, existingApp, settings, currentCount] = await Promise.all([
    StudentProfile.findOne({ user: req.user._id }),
    Application.findOne({ student: req.user._id, drive: drive._id }),
    SystemSetting.findOne({ key: 'global' }),
    Application.countDocuments({ student: req.user._id }),
  ]);

  if (settings && currentCount >= settings.maxApplicationsPerStudent) {
    throw new ApiError(
      400,
      `Application limit reached (max ${settings.maxApplicationsPerStudent} applications allowed).`
    );
  }

  const eligibility = checkDriveEligibility(profile, drive, existingApp);
  if (!eligibility.eligible) {
    throw new ApiError(
      eligibility.alreadyApplied ? 409 : 400,
      eligibility.reasons[0] || 'You are not eligible for this placement drive.'
    );
  }

  const application = await Application.create({
    student: req.user._id,
    studentProfile: profile._id,
    drive: drive._id,
    company: drive.company._id,
    status: 'Applied',
    statusHistory: [
      {
        status: 'Applied',
        remarks: 'Application submitted by student.',
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    ],
  });

  await createNotification({
    recipient: req.user._id,
    title: `Application Submitted: ${drive.company.name}`,
    message: `Your application for ${drive.jobRole} at ${drive.company.name} has been received.`,
    type: 'application',
    relatedId: application._id,
    relatedModel: 'Application',
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    application,
  });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const filter = { student: req.user._id };
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const applications = await Application.find(filter)
    .populate('company', 'name logoUrl industry location')
    .populate('drive', 'jobRole jobLocation packageCTC driveDate status')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    applications,
  });
});

const getAllApplications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));

  const filter = {};
  if (req.query.driveId) filter.drive = req.query.driveId;
  if (req.query.status) filter.status = req.query.status;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate('student', 'name email phone')
      .populate('studentProfile', 'rollNumber branch cgpa activeBacklogs resume')
      .populate('company', 'name')
      .populate('drive', 'jobRole packageCTC driveDate')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({
    success: true,
    applications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, remarks = '' } = req.body;

  const application = await Application.findById(req.params.id)
    .populate('company', 'name')
    .populate('drive', 'jobRole packageCTC');

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  application.status = status;
  application.statusHistory.push({
    status,
    remarks: String(remarks).trim(),
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });

  await application.save();

  if (status === 'Selected') {
    await StudentProfile.findByIdAndUpdate(application.studentProfile, {
      isPlaced: true,
      placedCompany: application.company._id,
      placedPackageLPA: application.drive?.packageCTC ?? null,
    });
  } else {
    const otherOffer = await Application.findOne({
      student: application.student,
      status: 'Selected',
      _id: { $ne: application._id },
    }).populate('drive', 'packageCTC');
    if (otherOffer) {
      await StudentProfile.findByIdAndUpdate(application.studentProfile, {
        isPlaced: true,
        placedCompany: otherOffer.company,
        placedPackageLPA: otherOffer.drive?.packageCTC ?? null,
      });
    } else {
      await StudentProfile.findByIdAndUpdate(application.studentProfile, {
        isPlaced: false,
        placedCompany: null,
        placedPackageLPA: null,
      });
    }
  }

  await createNotification({
    recipient: application.student,
    title: `Application Update: ${application.company?.name || 'Drive'}`,
    message: `Your application status for ${application.drive?.jobRole || 'the role'} is now "${status}".${
      remarks ? ` Remarks: ${remarks}` : ''
    }`,
    type: 'application',
    relatedId: application._id,
    relatedModel: 'Application',
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'UPDATE_APPLICATION_STATUS',
    targetModel: 'Application',
    targetId: application._id,
    details: { status, remarks },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Application status updated.',
    application,
  });
});

module.exports = {
  applyToDrive,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
};
