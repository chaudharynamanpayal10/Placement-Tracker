const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Department = require('../models/Department');
const SystemSetting = require('../models/SystemSetting');
const ActivityLog = require('../models/ActivityLog');
const { logActivity } = require('../services/auditService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const filter = {};
  if (req.query.role) filter.role = req.query.role;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const createOfficer = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const officer = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    role: 'officer',
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CREATE_PLACEMENT_OFFICER',
    targetModel: 'User',
    targetId: officer._id,
    details: { email: officer.email },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Placement Officer created successfully.',
    user: {
      _id: officer._id,
      name: officer.name,
      email: officer.email,
      phone: officer.phone,
      role: officer.role,
      isActive: officer.isActive,
    },
  });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new ApiError(404, 'User not found.');
  }
  if (targetUser.role === 'super_admin') {
    throw new ApiError(403, 'Cannot suspend a Super Admin account.');
  }

  targetUser.isActive = Boolean(req.body.isActive);
  await targetUser.save({ validateBeforeSave: false });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: targetUser.isActive ? 'ACTIVATE_USER' : 'SUSPEND_USER',
    targetModel: 'User',
    targetId: targetUser._id,
    details: { email: targetUser.email },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: `User ${targetUser.isActive ? 'activated' : 'suspended'}.`,
    user: targetUser,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new ApiError(404, 'User not found.');
  }
  if (targetUser.role === 'super_admin') {
    throw new ApiError(403, 'Cannot delete a Super Admin account.');
  }

  if (targetUser.role === 'student') {
    await StudentProfile.deleteOne({ user: targetUser._id });
  }
  await targetUser.deleteOne();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DELETE_USER',
    targetModel: 'User',
    targetId: targetUser._id,
    details: { email: targetUser.email, role: targetUser.role },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'User deleted successfully.',
  });
});

const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().sort({ code: 1 });
  res.json({ success: true, departments });
});

const getPublicDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find({ isActive: true }).sort({ code: 1 });
  res.json({ success: true, departments });
});

const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create({
    code: String(req.body.code).trim().toUpperCase(),
    name: String(req.body.name).trim(),
    isActive: req.body.isActive !== false,
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CREATE_DEPARTMENT',
    targetModel: 'Department',
    targetId: department._id,
    details: { code: department.code, name: department.name },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    department,
  });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndUpdate(
    req.params.id,
    {
      ...(req.body.code ? { code: String(req.body.code).trim().toUpperCase() } : {}),
      ...(req.body.name ? { name: String(req.body.name).trim() } : {}),
      ...(req.body.isActive !== undefined ? { isActive: Boolean(req.body.isActive) } : {}),
    },
    { new: true, runValidators: true }
  );

  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  res.json({
    success: true,
    department,
  });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DELETE_DEPARTMENT',
    targetModel: 'Department',
    targetId: department._id,
    details: { code: department.code },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Department deleted.',
  });
});

const getSettings = asyncHandler(async (req, res) => {
  let settings = await SystemSetting.findOne({ key: 'global' });
  if (!settings) {
    settings = await SystemSetting.create({ key: 'global' });
  }
  res.json({ success: true, settings });
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SystemSetting.findOneAndUpdate(
    { key: 'global' },
    {
      academicYear: req.body.academicYear,
      allowRegistrations: Boolean(req.body.allowRegistrations),
      maxApplicationsPerStudent: Number(req.body.maxApplicationsPerStudent),
      defaultMaxResumeMB: Number(req.body.defaultMaxResumeMB),
      updatedBy: req.user._id,
    },
    { new: true, upsert: true, runValidators: true }
  );

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'UPDATE_SYSTEM_SETTINGS',
    targetModel: 'SystemSetting',
    targetId: settings._id,
    details: { academicYear: settings.academicYear },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'System settings updated.',
    settings,
  });
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const logs = await ActivityLog.find()
    .populate('actor', 'name email role')
    .sort({ createdAt: -1 })
    .limit(limit);

  res.json({
    success: true,
    logs,
  });
});

module.exports = {
  getUsers,
  createOfficer,
  toggleUserStatus,
  deleteUser,
  getDepartments,
  getPublicDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getSettings,
  updateSettings,
  getActivityLogs,
};
