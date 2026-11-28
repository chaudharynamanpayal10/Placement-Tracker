const StudentProfile = require('../models/StudentProfile');
const Company = require('../models/Company');
const PlacementDrive = require('../models/PlacementDrive');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

const getOverview = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    placedStudents,
    totalCompanies,
    activeDrives,
    statusAggregation,
    yearWiseAggregation,
    packageDrives,
    recentApplications,
    recentDrives,
    recentStudents,
    upcomingActivities,
  ] = await Promise.all([
    StudentProfile.countDocuments(),
    StudentProfile.countDocuments({ isPlaced: true }),
    Company.countDocuments(),
    PlacementDrive.countDocuments({ status: 'Active' }),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]),
    StudentProfile.aggregate([
      {
        $group: {
          _id: '$passingYear',
          totalStudents: { $sum: 1 },
          placedStudents: {
            $sum: { $cond: [{ $eq: ['$isPlaced', true] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          year: '$_id',
          totalStudents: 1,
          placedStudents: 1,
        },
      },
    ]),
    PlacementDrive.find().select('packageCTC'),
    Application.find()
      .populate('student', 'name email')
      .populate('company', 'name')
      .populate('drive', 'jobRole')
      .sort({ createdAt: -1 })
      .limit(5),
    PlacementDrive.find()
      .populate('company', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
    StudentProfile.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
    PlacementDrive.find({ status: { $in: ['Active', 'Upcoming'] } })
      .populate('company', 'name')
      .sort({ driveDate: 1 })
      .limit(5),
  ]);

  const unplacedStudents = Math.max(0, totalStudents - placedStudents);
  const placementPercentage =
    totalStudents > 0 ? Number(((placedStudents / totalStudents) * 100).toFixed(1)) : 0;

  const brackets = [
    { range: '< 5 LPA', min: 0, max: 5, count: 0 },
    { range: '5 - 10 LPA', min: 5, max: 10, count: 0 },
    { range: '10 - 15 LPA', min: 10, max: 15, count: 0 },
    { range: '15+ LPA', min: 15, max: Infinity, count: 0 },
  ];

  for (const d of packageDrives) {
    const ctc = Number(d.packageCTC) || 0;
    const match = brackets.find((b) => ctc >= b.min && ctc < b.max);
    if (match) match.count += 1;
  }

  res.json({
    success: true,
    overview: {
      totalStudents,
      placedStudents,
      unplacedStudents,
      totalCompanies,
      activeDrives,
      placementPercentage,
    },
    applicationStatusDistribution: statusAggregation,
    yearWiseStats: yearWiseAggregation,
    packageDistribution: packageDrives.length > 0 ? brackets.map(({ range, count }) => ({ range, count })) : [],
    recentApplications,
    recentDrives,
    recentStudents,
    upcomingActivities,
  });
});

const getDepartmentWise = asyncHandler(async (req, res) => {
  const departments = await StudentProfile.aggregate([
    {
      $group: {
        _id: '$branch',
        totalStudents: { $sum: 1 },
        placedStudents: {
          $sum: { $cond: [{ $eq: ['$isPlaced', true] }, 1, 0] },
        },
        avgCgpa: { $avg: '$cgpa' },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        branch: '$_id',
        totalStudents: 1,
        placedStudents: 1,
        avgCgpa: { $round: [{ $ifNull: ['$avgCgpa', 0] }, 2] },
      },
    },
  ]);

  res.json({
    success: true,
    departments,
  });
});

const getCompanyWise = asyncHandler(async (req, res) => {
  const companies = await Application.aggregate([
    { $match: { status: 'Selected' } },
    {
      $group: {
        _id: '$company',
        selectedCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'companies',
        localField: '_id',
        foreignField: '_id',
        as: 'companyDoc',
      },
    },
    { $unwind: '$companyDoc' },
    {
      $project: {
        _id: 0,
        companyId: '$_id',
        companyName: '$companyDoc.name',
        selectedCount: 1,
      },
    },
    { $sort: { selectedCount: -1 } },
  ]);

  res.json({
    success: true,
    companies,
  });
});

module.exports = { getOverview, getDepartmentWise, getCompanyWise };
