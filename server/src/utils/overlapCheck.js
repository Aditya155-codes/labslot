import Booking from '../models/Booking.js';

const overlapCheck = async (equipmentId, startTime, endTime, excludeBookingId) => {
  const query = {
    equipmentId,
    status: { $in: ['pending', 'approved'] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Boolean(await Booking.exists(query));
};

export default overlapCheck;
