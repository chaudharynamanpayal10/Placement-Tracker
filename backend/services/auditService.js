const ActivityLog = require('../models/ActivityLog');

async function logActivity({
  actor,
  actorRole,
  action,
  targetModel = '',
  targetId = null,
  details = {},
  ipAddress = '',
}) {
  try {
    await ActivityLog.create({
      actor,
      actorRole,
      action,
      targetModel,
      targetId,
      details,
      ipAddress,
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

module.exports = { logActivity };
