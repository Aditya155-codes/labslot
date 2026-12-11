import bcrypt from 'bcryptjs';
import Equipment from '../models/Equipment.js';
import User from '../models/User.js';

const demoEquipment = [
  { name: 'Oscilloscope', category: 'Electronics', location: 'Engineering Lab 1' },
  { name: 'Digital Multimeter', category: 'Electronics', location: 'Engineering Lab 1' },
  { name: '3D Printer', category: 'Fabrication', location: 'Maker Space' },
  { name: 'Soldering Station', category: 'Electronics', location: 'Engineering Lab 2' },
  { name: 'Microscope', category: 'Biology', location: 'Life Sciences Lab' },
  { name: 'Arduino Starter Kit', category: 'Computing', location: 'Computer Lab 3' },
];

const seedDemoData = async () => {
  if ((await User.countDocuments()) === 0) {
    const accounts = [
      { name: 'Demo Student', email: 'student@labslot.test', password: 'Student123!', role: 'student' },
      { name: 'Demo Admin', email: 'admin@labslot.test', password: 'Admin123!', role: 'admin' },
    ];

    await User.insertMany(
      await Promise.all(
        accounts.map(async ({ password, ...user }) => ({
          ...user,
          passwordHash: await bcrypt.hash(password, 10),
        })),
      ),
    );
  }

  if ((await Equipment.countDocuments()) === 0) {
    await Equipment.insertMany(demoEquipment);
  }
};

export default seedDemoData;
