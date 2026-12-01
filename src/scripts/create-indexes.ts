import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { ensureIndexes } from './indexes.js';
dotenv.config();

const uri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/homestay_booking';

async function main() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) throw new Error('Không kết nối được MongoDB');
  await ensureIndexes(db);
  console.log('✅ Đã tạo/cập nhật các index MongoDB.');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Lỗi khi tạo index:', err);
  process.exit(1);
});
