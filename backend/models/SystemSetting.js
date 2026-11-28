const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global',
    },
    academicYear: {
      type: String,
      default: '2026-27',
    },
    allowRegistrations: {
      type: Boolean,
      default: true,
    },
    maxApplicationsPerStudent: {
      type: Number,
      default: 15,
      min: 1,
    },
    defaultMaxResumeMB: {
      type: Number,
      default: 5,
      min: 1,
      max: 20,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
