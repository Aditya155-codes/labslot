import mongoose from 'mongoose';

const connectDB = async () => {
  const { MONGO_URI } = process.env;

  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  await mongoose.connect(MONGO_URI);
};

export default connectDB;
