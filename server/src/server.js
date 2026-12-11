import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import seedDemoData from './config/seed.js';

const PORT = process.env.PORT || 5000;

await connectDB();
await seedDemoData();

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
