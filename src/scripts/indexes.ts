import mongoose from 'mongoose';

/** Tạo index cần thiết cho tìm phòng, chống trùng lịch, đánh giá và yêu thích. */
export async function ensureIndexes(db: mongoose.mongo.Db): Promise<void> {
  // Xóa index cũ do Mongoose tự tạo để tránh xung đột tên/options khi đổi tên.
  const collections = ['users', 'rooms', 'bookings', 'reviews', 'favorites', 'vouchers'];
  await Promise.all(
    collections.map(async (name) => {
      let old: Array<{ name?: string }> = [];
      try { old = await db.collection(name).indexes(); } catch (_) { /* collection chưa tồn tại */ }
      await Promise.all(
        old.filter((ix) => ix.name && ix.name !== '_id_').map((ix) => db.collection(name).dropIndex(ix.name!)),
      );
    }),
  );

  await Promise.all([
    db.collection('rooms').createIndex({ approvalStatus: 1, status: 1 }, { name: 'rooms_public_status' }),
    db.collection('rooms').createIndex({ hostId: 1, status: 1 }, { name: 'rooms_host_status' }),
    db.collection('rooms').createIndex({ 'address.city': 1, status: 1 }, { name: 'rooms_city_status' }),
    db.collection('rooms').createIndex(
      { 'address.province': 1, 'address.canonicalProvince': 1 },
      { name: 'rooms_province' },
    ),
    db.collection('rooms').createIndex({ pricePerNight: 1 }, { name: 'rooms_price' }),
    db.collection('bookings').createIndex(
      { roomId: 1, status: 1, checkInDate: 1, checkOutDate: 1 },
      { name: 'bookings_overlap' },
    ),
    db.collection('bookings').createIndex({ customerId: 1 }, { name: 'bookings_customer' }),
    db.collection('reviews').createIndex({ roomId: 1 }, { name: 'reviews_room' }),
    db.collection('reviews').createIndex({ customerId: 1 }, { name: 'reviews_customer' }),
    db.collection('favorites').createIndex(
      { userId: 1, roomId: 1 },
      { name: 'favorites_unique', unique: true },
    ),
    db.collection('users').createIndex({ email: 1 }, { name: 'users_email_unique', unique: true }),
    db.collection('vouchers').createIndex({ code: 1 }, { name: 'vouchers_code_unique', unique: true }),
  ]);
}
