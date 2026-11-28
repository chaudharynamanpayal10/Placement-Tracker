const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company reference is required'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    jobLocation: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    packageCTC: {
      type: Number,
      required: [true, 'Package CTC (LPA) is required'],
      min: [0, 'Package cannot be negative'],
    },
    eligibility: {
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      eligibleBranches: {
        type: [String],
        required: [true, 'At least one eligible branch is required'],
      },
      maxBacklogs: { type: Number, min: 0, default: 0 },
      minTenthPercentage: { type: Number, min: 0, max: 100, default: 0 },
      minTwelfthPercentage: { type: Number, min: 0, max: 100, default: 0 },
      passingYear: { type: Number, required: true },
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    driveDate: {
      type: Date,
      required: [true, 'Drive date is required'],
    },
    selectionProcess: {
      type: [String],
      default: ['Resume Shortlisting', 'Online Assessment', 'Technical Interview', 'HR Interview'],
    },
    vacancies: {
      type: Number,
      required: true,
      min: [1, 'At least 1 vacancy is required'],
      default: 1,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Active', 'Closed', 'Completed'],
      default: 'Active',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

placementDriveSchema.index({ status: 1, applicationDeadline: 1 });

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
