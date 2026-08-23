const digilockerService = require('../services/digilocker.service');
const asyncHandler = require('../utils/asyncHandler');
const { z } = require('zod');

const digilockerSchema = z.object({
  documentType: z.enum(['aadhaar', 'pan', 'driving_license']),
  documentId: z.string().trim().min(4).max(40),
  fullName: z.string().trim().min(2).max(120).optional(),
  dob: z.coerce.date().optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  languages: z.array(z.string().trim().min(1)).max(20).optional(),
  city: z.string().trim().max(80).optional(),
  experienceYears: z.number().int().min(0).max(80).optional(),
  specialties: z.array(z.string().trim().min(1)).max(20).optional(),
  bio: z.string().trim().max(1000).optional(),
});

exports.verify = asyncHandler(async (req, res) => {
  const parsed = digilockerSchema.parse(req.body);
  const result = await digilockerService.verifyAndRegisterGuide(req.user._id, parsed);
  res.status(200).json(result);
});

exports.listGuides = asyncHandler(async (req, res) => {
  const result = await digilockerService.listGuides(req.query);
  res.status(200).json(result);
});

exports.getGuide = asyncHandler(async (req, res) => {
  const guide = await digilockerService.getGuide(req.params.id);
  res.status(200).json({ guide });
});
