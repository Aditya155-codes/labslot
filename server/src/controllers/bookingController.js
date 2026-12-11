import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Equipment from '../models/Equipment.js';
import AppError from '../utils/AppError.js';
import overlapCheck from '../utils/overlapCheck.js';

export const listBookings = async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { studentId: req.user.id };
  const bookings = await Booking.find(filter)
    .populate('equipmentId')
    .populate('studentId', 'name email')
    .sort({ startTime: 1 });
  res.json(bookings);
};

export const getAvailability = async (req, res) => {
  const { equipmentId, date } = req.query;
  if (!mongoose.isValidObjectId(equipmentId)) {
    throw new AppError(400, 'A valid equipmentId is required');
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError(400, 'date must use YYYY-MM-DD format');
  }

  const startOfDay = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(startOfDay.getTime()) || startOfDay.toISOString().slice(0, 10) !== date) {
    throw new AppError(400, 'date must be a valid calendar date');
  }
  const endOfDay = new Date(startOfDay);
  endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) throw new AppError(404, 'Equipment not found');

  const bookings = await Booking.find({
    equipmentId,
    status: { $in: ['pending', 'approved'] },
    startTime: { $lt: endOfDay },
    endTime: { $gt: startOfDay },
  }).sort({ startTime: 1 });

  res.json({ equipmentId, date, bookings });
};

export const createBooking = async (req, res) => {
  const { equipmentId, purpose, startTime, endTime } = req.body ?? {};
  if (
    !mongoose.isValidObjectId(equipmentId) ||
    typeof purpose !== 'string' ||
    !purpose.trim()
  ) {
    throw new AppError(400, 'Valid equipmentId and purpose are required');
  }

  if (
    typeof startTime !== 'string' ||
    typeof endTime !== 'string' ||
    !startTime ||
    !endTime
  ) {
    throw new AppError(400, 'A valid startTime before endTime is required');
  }
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start >= end
  ) {
    throw new AppError(400, 'A valid startTime before endTime is required');
  }

  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) throw new AppError(404, 'Equipment not found');
  if (equipment.status === 'damaged') {
    throw new AppError(400, 'Damaged equipment cannot be booked');
  }
  if (await overlapCheck(equipmentId, start, end)) {
    throw new AppError(409, 'This equipment is already booked for that time');
  }

  const booking = await Booking.create({
    equipmentId,
    studentId: req.user.id,
    purpose: purpose.trim(),
    startTime: start,
    endTime: end,
  });
  res.status(201).json(booking);
};

export const decideBooking = async (req, res) => {
  const body = req.body ?? {};
  const decision = body.decision ?? body.status;
  const status = decision === 'approve' || decision === 'approved'
    ? 'approved'
    : decision === 'reject' || decision === 'rejected'
      ? 'rejected'
      : null;
  if (!status) throw new AppError(400, 'decision must be approve or reject');

  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError(404, 'Booking not found');
  if (booking.status !== 'pending') {
    throw new AppError(409, 'Only pending bookings can be decided');
  }

  if (
    status === 'approved' &&
    (await overlapCheck(booking.equipmentId, booking.startTime, booking.endTime, booking._id))
  ) {
    throw new AppError(409, 'This booking overlaps another pending or approved booking');
  }

  booking.status = status;
  await booking.save();
  res.json(booking);
};

export const getBookingStats = async (req, res) => {
  const [byStatus, byEquipment] = await Promise.all([
    Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Booking.aggregate([
      { $group: { _id: '$equipmentId', count: { $sum: 1 } } },
      {
        $lookup: {
          from: Equipment.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'equipment',
        },
      },
      { $unwind: { path: '$equipment', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          equipmentId: '$_id',
          name: '$equipment.name',
          count: 1,
        },
      },
      { $sort: { count: -1, name: 1 } },
    ]),
  ]);
  const totalBookings = byStatus.reduce((total, item) => total + item.count, 0);

  res.json({ totalBookings, byStatus, byEquipment });
};
