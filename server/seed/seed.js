// Usage: npm run seed
// Replaces everything in the "applications" collection with sample data.
import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import Application from '../models/Application.js';
import { buildSampleApplications } from './sampleData.js';

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to seed while NODE_ENV=production.');
    process.exit(1);
  }

  try {
    await connectDB(process.env.MONGO_URI);
    const removed = await Application.deleteMany({});
    const inserted = await Application.insertMany(buildSampleApplications());
    console.log(`Removed ${removed.deletedCount} old documents.`);
    console.log(`Inserted ${inserted.length} sample applications.`);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seed();
