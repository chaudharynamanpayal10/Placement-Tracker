const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const { createBulkNotifications } = require('../services/notificationService');
const { logActivity } = require('../services/auditService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  res.json({
    success: true,
    notifications,
    unreadCount,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  res.json({
    success: true,
    notification,
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  res.json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find()
    .populate('createdBy', 'name role')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    success: true,
    announcements,
  });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, priority = 'normal', targetBranches = [], expiresAt = null } = req.body;

  const normalizedBranches = Array.isArray(targetBranches)
    ? targetBranches.map((b) => String(b).trim().toUpperCase()).filter(Boolean)
    : [];

  const announcement = await Announcement.create({
    title: title.trim(),
    content: content.trim(),
    priority,
    targetBranches: normalizedBranches,
    createdBy: req.user._id,
    expiresAt: expiresAt || null,
  });

  let recipientIds = [];
  if (normalizedBranches.length > 0) {
    const profiles = await StudentProfile.find({ branch: { $in: normalizedBranches } }).select(
      'user'
    );
    recipientIds = profiles.map((p) => p.user);
  } else {
    const students = await User.find({ role: 'student', isActive: true }).select('_id');
    recipientIds = students.map((s) => s._id);
  }

  await createBulkNotifications(recipientIds, {
    title: `Announcement: ${announcement.title}`,
    message: announcement.content.slice(0, 180),
    type: 'announcement',
    relatedId: announcement._id,
    relatedModel: 'Announcement',
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CREATE_ANNOUNCEMENT',
    targetModel: 'Announcement',
    targetId: announcement._id,
    details: { title: announcement.title, priority },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Announcement published successfully.',
    announcement,
  });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  res.json({
    success: true,
    message: 'Announcement deleted.',
  });
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
};
