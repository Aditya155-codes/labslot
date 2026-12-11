import Equipment from '../models/Equipment.js';
import AppError from '../utils/AppError.js';

export const listEquipment = async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status) filter.status = req.query.status;

  res.json(await Equipment.find(filter).sort({ name: 1 }));
};

export const createEquipment = async (req, res) => {
  const { name, category, location } = req.body ?? {};
  const equipment = await Equipment.create({ name, category, location });
  res.status(201).json(equipment);
};

export const reportDamage = async (req, res) => {
  const { damageReport } = req.body ?? {};
  if (typeof damageReport !== 'string' || !damageReport.trim()) {
    throw new AppError(400, 'A damage report is required');
  }

  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new AppError(404, 'Equipment not found');

  equipment.status = 'damaged';
  equipment.damageReport = damageReport.trim();
  await equipment.save();
  res.json(equipment);
};

export const repairEquipment = async (req, res) => {
  const equipment = await Equipment.findById(req.params.id);
  if (!equipment) throw new AppError(404, 'Equipment not found');

  equipment.status = 'available';
  equipment.damageReport = '';
  await equipment.save();
  res.json(equipment);
};
