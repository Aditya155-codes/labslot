import mongoose from 'mongoose';

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['available', 'damaged', 'maintenance'],
    default: 'available',
  },
  damageReport: { type: String, default: '' },
});

export default mongoose.model('Equipment', equipmentSchema);
