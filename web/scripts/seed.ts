import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../src/lib/db';
import { KnowledgeEntry, Plant, User } from '../src/lib/models';
import { PLANTS, KNOWLEDGE } from './seed-data';

async function main() {
  await connectDB();

  for (const p of PLANTS) {
    await Plant.updateOne({ slug: p.slug }, { $set: p }, { upsert: true });
  }
  console.log(`Plants upserted: ${PLANTS.length}`);

  for (const k of KNOWLEDGE) {
    await KnowledgeEntry.updateOne({ title: k.title }, { $set: k }, { upsert: true });
  }
  console.log(`Knowledge entries upserted: ${KNOWLEDGE.length}`);

  const email = (process.env.ADMIN_EMAIL || 'admin@intelligarden.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  if (!(await User.exists({ email }))) {
    await User.create({
      name: process.env.ADMIN_NAME || 'IntelliGarden Admin',
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'admin',
      location: {
        city: process.env.ADMIN_CITY || 'London',
        country: process.env.ADMIN_COUNTRY || 'United Kingdom',
        latitude: Number(process.env.ADMIN_LAT || 51.5072),
        longitude: Number(process.env.ADMIN_LON || -0.1276),
      },
    });
    console.log(`Admin created: ${email}  (change the password after first login)`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
