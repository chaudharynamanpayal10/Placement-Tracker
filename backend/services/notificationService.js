const Notification = require('../models/Notification');

async function createNotification({
  recipient,
  title,
  message,
  type = 'system',
  relatedId = null,
  relatedModel = '',
}) {
  return Notification.create({
    recipient,
    title,
    message,
    type,
    relatedId,
    relatedModel,
  });
}

async function createBulkNotifications(recipientIds, payload) {
  if (!Array.isArray(recipientIds) || recipientIds.length === 0) return [];
  const docs = recipientIds.map((recipient) => ({
    recipient,
    title: payload.title,
    message: payload.message,
    type: payload.type || 'system',
    relatedId: payload.relatedId || null,
    relatedModel: payload.relatedModel || '',
  }));
  return Notification.insertMany(docs, { ordered: false });
}

module.exports = { createNotification, createBulkNotifications };
