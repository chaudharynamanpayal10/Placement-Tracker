const Company = require('../models/Company');
const PlacementDrive = require('../models/PlacementDrive');
const { logActivity } = require('../services/auditService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCompanies = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const sortField = req.query.sort === '-createdAt' ? { createdAt: -1 } : { name: 1 };

  const filter = {};
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    filter.$or = [{ name: regex }, { location: regex }, { industry: regex }];
  }
  if (req.query.industry) {
    filter.industry = String(req.query.industry).trim();
  }

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .sort(sortField)
      .skip((page - 1) * limit)
      .limit(limit),
    Company.countDocuments(filter),
  ]);

  res.json({
    success: true,
    companies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  const drives = await PlacementDrive.find({ company: company._id }).sort({ createdAt: -1 });
  res.json({
    success: true,
    company,
    drives,
  });
});

const createCompany = asyncHandler(async (req, res) => {
  const { name, logoUrl, description, industry, website, location, hrContact } = req.body;
  const company = await Company.create({
    name,
    logoUrl,
    description,
    industry,
    website,
    location,
    hrContact,
    createdBy: req.user._id,
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CREATE_COMPANY',
    targetModel: 'Company',
    targetId: company._id,
    details: { name: company.name },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Company added successfully.',
    company,
  });
});

const updateCompany = asyncHandler(async (req, res) => {
  const { name, logoUrl, description, industry, website, location, hrContact } = req.body;
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { name, logoUrl, description, industry, website, location, hrContact },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'UPDATE_COMPANY',
    targetModel: 'Company',
    targetId: company._id,
    details: { name: company.name },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Company updated successfully.',
    company,
  });
});

const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  const linkedDrives = await PlacementDrive.countDocuments({ company: company._id });
  if (linkedDrives > 0) {
    throw new ApiError(
      400,
      'Cannot delete company with existing placement drives. Delete its drives first.'
    );
  }

  await company.deleteOne();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DELETE_COMPANY',
    targetModel: 'Company',
    targetId: company._id,
    details: { name: company.name },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: 'Company deleted successfully.',
  });
});

module.exports = {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};
