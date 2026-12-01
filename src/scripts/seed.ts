import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import { PROVINCES, findProvince } from './data/provinces.js';
import {
  GUESTS,
  reviewComment,
  roomAmenities,
  roomDescription,
  roomImages,
  roomName,
  roomPrice,
  roomType,
} from './data/catalog.js';
dotenv.config();

const mongoUri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/homestay_booking';

import { ensureIndexes } from './indexes.js';

async function seed() {
  console.log('🔄 Đang kết nối MongoDB tại:', mongoUri);
  await mongoose.connect(mongoUri);
  console.log('✅ Đã kết nối thành công tới MongoDB!');

  const db = mongoose.connection.db;
  if (!db) {
    console.error('Không tìm thấy cơ sở dữ liệu');
    process.exit(1);
  }

  // Xóa dữ liệu cũ
  console.log('🧹 Đang làm sạch dữ liệu cũ...');
  await db.collection('users').deleteMany({});
  await db.collection('rooms').deleteMany({});
  await db.collection('bookings').deleteMany({});
  await db.collection('reviews').deleteMany({});
  await db.collection('favorites').deleteMany({});
  await db.collection('vouchers').deleteMany({});
  await ensureIndexes(db);
  console.log('✅ Đã tạo các index MongoDB cần thiết');

  console.log('🌱 Đang tạo tài khoản mẫu...');
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('123456', salt);

  const adminInsert = await db.collection('users').insertOne({
    email: 'admin@homestay.com',
    password: passwordHash,
    fullName: 'Quản Trị Viên Hệ Thống',
    phoneNumber: '0901111222',
    role: 'admin',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const hostInsert = await db.collection('users').insertOne({
    email: 'host@homestay.com',
    password: passwordHash,
    fullName: 'Chủ Homestay Mơ Mộng',
    phoneNumber: '0903333444',
    role: 'host',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const customerInsert = await db.collection('users').insertOne({
    email: 'customer@homestay.com',
    password: passwordHash,
    fullName: 'Nguyễn Văn Khách',
    phoneNumber: '0905555666',
    role: 'customer',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const hostId = hostInsert.insertedId;
  const customerId = customerInsert.insertedId;
  void adminInsert;

  console.log(`👥 Đang tạo ${GUESTS.length} tài khoản khách có ảnh đại diện thật...`);
  const guestInsert = await db.collection('users').insertMany(
    GUESTS.map((g) => ({
      email: g.email,
      password: passwordHash,
      fullName: g.fullName,
      phoneNumber: g.phoneNumber,
      role: 'customer',
      avatar: g.avatar,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  );
  const guestIds = Object.values(guestInsert.insertedIds);

  console.log('🏡 Đang tạo 24 homestay mẫu từ DESIGN.md...');
  const roomsData = [
  {
    "name": "The Wilder-Nest Homestay Đà Lạt",
    "description": "Tọa lạc giữa đồi thông thơ mộng tại Hồ Tuyền Lâm, không gian yên bình, view săn mây và ngắm hoàng hôn tuyệt đẹp.",
    "roomType": "entire_homestay",
    "pricePerNight": 950000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Khu vực BBQ ngoài trời",
      "Bếp đầy đủ gia vị",
      "Chỗ đỗ xe miễn phí",
      "Máy pha cà phê"
    ],
    "images": [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945"
    ],
    "address": {
      "street": "Đường Hoa Cẩm Tú Cầu",
      "district": "Phường 3",
      "city": "Đà Lạt",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Old Quarter Cozy Studio Hà Nội",
    "description": "Căn hộ phong cách Indochine hoài cổ ngay trung tâm Phố Cổ Hà Nội, cách Hồ Gươm 3 phút đi bộ.",
    "roomType": "suite",
    "pricePerNight": 750000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi",
      "Điều hòa 2 chiều",
      "Smart TV Netflix",
      "Bếp nhỏ",
      "Tủ lạnh",
      "Ban công ngắm phố"
    ],
    "images": [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843"
    ],
    "address": {
      "street": "Hàng Gai",
      "district": "Quận Hoàn Kiếm",
      "city": "Hà Nội",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Sapa Cloud Villa",
    "description": "Biệt thự trên đồi, sáng sớm nguyên mây, ban công nhìn thung lũng Mường Hoa.",
    "roomType": "villa",
    "pricePerNight": 1200000,
    "capacity": 6,
    "bedroomCount": 3,
    "bathroomCount": 2,
    "amenities": [
      "Wifi",
      "Bếp đầy đủ",
      "Ban công",
      "Chỗ đỗ xe",
      "Máy nước nóng"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Đường Mường Hoa",
      "district": "Sa Pa",
      "city": "Sa Pa",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Nha Trang Sea Breeze Studio",
    "description": "Căn hộ view biển, cách bãi biển Trần Phú 5 phút đi bộ, ban công ngắm hoàng hôn.",
    "roomType": "suite",
    "pricePerNight": 890000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi",
      "Điều hòa",
      "Smart TV",
      "Tủ lạnh",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trần Phú",
      "district": "Quận Nha Trang",
      "city": "Nha Trang",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Phu Quoc Garden Bungalow",
    "description": "Bungalow giữa vườn nhiệt đới, cách bãi Dương Đông 10 phút, yên tĩnh và riêng tư.",
    "roomType": "entire_homestay",
    "pricePerNight": 1050000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 1,
    "amenities": [
      "Wifi",
      "Hồ bơi",
      "Bếp nhỏ",
      "Chỗ đỗ xe",
      "BBQ"
    ],
    "images": [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Đường Trần Hưng Đạo",
      "district": "Dương Đông",
      "city": "Phú Quốc",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Hoi An Ancient House",
    "description": "Ng nhà cổ phố Hội, sân vườn nhỏ, đi bộ 3 phút tới Chùa Cầu và đò sông Hoài.",
    "roomType": "entire_homestay",
    "pricePerNight": 820000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 2,
    "amenities": [
      "Wifi",
      "Bếp đầy đủ",
      "Sân vườn",
      "Xe đạp miễn phí",
      "Máy nước nóng"
    ],
    "images": [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Nguyễn Thái Học",
      "district": "Hội An",
      "city": "Hội An",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Da Lat Pine Deluxe",
    "description": "Phòng deluxe giữa rừng thông, gần Hồ Tuyền Lâm, sáng sớm có hơi sương và chim hót.",
    "roomType": "deluxe",
    "pricePerNight": 680000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi",
      "Máy nước nóng",
      "Bếp nhỏ",
      "Chỗ đỗ xe",
      "Cà phê miễn phí"
    ],
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Đường Hoa Cẩm Tú Cầu",
      "district": "Phường 3",
      "city": "Đà Lạt",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Hanoi Tay Ho Standard",
    "description": "Phòng sạch sẽ gần Hồ Tây, kết nối nhanh tới trung tâm, phù hợp chuyến công tác ngắn ngày.",
    "roomType": "standard",
    "pricePerNight": 550000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi",
      "Điều hòa",
      "Tủ lạnh",
      "Smart TV"
    ],
    "images": [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Đường Thụy Khuê",
      "district": "Quận Tây Hồ",
      "city": "Hà Nội",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Dalat Forest Glass House",
    "description": "Biệt thự kính giữa rừng thông, phòng khách nhìn ra thung lũng và ban công nắng sớm.",
    "roomType": "villa",
    "pricePerNight": 1500000,
    "capacity": 6,
    "bedroomCount": 3,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Đà Lạt",
      "city": "Đà Lạt",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Dalat Cosy Attic",
    "description": "Gác xép ấm cúng gần chợ Đà Lạt, phù hợp cặp đôi thích không gian nhỏ và yên tĩnh.",
    "roomType": "standard",
    "pricePerNight": 620000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Đà Lạt",
      "city": "Đà Lạt",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Hanoi Old Quarter Loft",
    "description": "Loft hiện đại ngay phố cổ, bước chân ra là phở và cà phê trứng, cách Hồ Gươm 4 phút.",
    "roomType": "suite",
    "pricePerNight": 780000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Hà Nội",
      "city": "Hà Nội",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Hanoi West Lake View",
    "description": "Phòng deluxe ban công nhìn Hồ Tây, buổi chiều nắng xuống rất đẹp.",
    "roomType": "deluxe",
    "pricePerNight": 920000,
    "capacity": 3,
    "bedroomCount": 2,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Hà Nội",
      "city": "Hà Nội",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Sa Pa Terrace Homestay",
    "description": "Nhà sàn bậc thang giữa ruộng lúa, sáng sớm nhìn mây phủ bản Mường Hoa.",
    "roomType": "entire_homestay",
    "pricePerNight": 1100000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Sa Pa",
      "city": "Sa Pa",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Sapa Wooden Cabin",
    "description": "Cabin gỗ nhỏ gần đỉnh Fansipan, tối có lửa trại và tiếng suối.",
    "roomType": "standard",
    "pricePerNight": 700000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Sa Pa",
      "city": "Sa Pa",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Hue Imperial Garden House",
    "description": "Nhà vườn cổ trong khu phố cố, cách Đại Nội 7 phút đi bộ, sân cây xanh mát.",
    "roomType": "entire_homestay",
    "pricePerNight": 890000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Huế",
      "city": "Huế",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Hoi An Riverside Suite",
    "description": "Suite view sông Hoài, tối thả hoa đăng tiện lợi, đi bộ tới Chùa Cầu 5 phút.",
    "roomType": "suite",
    "pricePerNight": 960000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Hội An",
      "city": "Hội An",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Danang Beach Front Villa",
    "description": "Biệt thự ngay bãi biển Mỹ Khê, hồ bơi riêng và sân hiên nhìn biển.",
    "roomType": "villa",
    "pricePerNight": 1800000,
    "capacity": 8,
    "bedroomCount": 4,
    "bathroomCount": 3,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Đà Nẵng",
      "city": "Đà Nẵng",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Nha Trang Coral Studio",
    "description": "Studio sáng sủa view biển, gần aquarium và phố đi bộ, nội thất mới.",
    "roomType": "suite",
    "pricePerNight": 840000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Nha Trang",
      "city": "Nha Trang",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Phu Quoc Sunset Villa",
    "description": "Villa hướng hoàng hôn, hồ bơi riêng và sân BBQ, cách bãi sao 10 phút.",
    "roomType": "villa",
    "pricePerNight": 1600000,
    "capacity": 6,
    "bedroomCount": 3,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Phú Quốc",
      "city": "Phú Quốc",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Phu Quoc Palm Bungalow",
    "description": "Bungalow dừa dưới tán cây, riêng tư, cách chợ đêm Dương Đông 8 phút.",
    "roomType": "entire_homestay",
    "pricePerNight": 1200000,
    "capacity": 4,
    "bedroomCount": 2,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Phú Quốc",
      "city": "Phú Quốc",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Cat Ba Cliff House",
    "description": "Nhà trên vách đá nhìn vịnh, ban công ngắm bình minh và thuyền ra khơi.",
    "roomType": "entire_homestay",
    "pricePerNight": 1300000,
    "capacity": 5,
    "bedroomCount": 3,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Cát Bà",
      "city": "Cát Bà",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Ha Long Bay View Suite",
    "description": "Suite view vịnh Hạ Long, sáng sớm sương phủ, có chỗ đỗ xe và thang máy.",
    "roomType": "suite",
    "pricePerNight": 1150000,
    "capacity": 3,
    "bedroomCount": 2,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Quảng Ninh",
      "city": "Quảng Ninh",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 4.5,
    "totalReviews": 2
  },
  {
    "name": "Saigon Skyline Apartment",
    "description": "Căn hộ hiện đại trung tâm, view tòa nhà Landmark 81, đi bộ tới nhà hát.",
    "roomType": "suite",
    "pricePerNight": 980000,
    "capacity": 2,
    "bedroomCount": 1,
    "bathroomCount": 1,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "TP. Hồ Chí Minh",
      "city": "TP. Hồ Chí Minh",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  },
  {
    "name": "Mui Ne Dune Retreat",
    "description": "Resort nhỏ cạnh đồi cát bay, phòng rộng, hồ bơi và bãi biển cách 300m.",
    "roomType": "villa",
    "pricePerNight": 1050000,
    "capacity": 5,
    "bedroomCount": 3,
    "bathroomCount": 2,
    "amenities": [
      "Wifi tốc độ cao",
      "Máy nước nóng",
      "Điều hòa",
      "Bếp",
      "Chỗ đỗ xe miễn phí",
      "Ban công"
    ],
    "images": [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&h=600&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&h=600&q=80"
    ],
    "address": {
      "street": "Trung tâm",
      "district": "Bình Thuận",
      "city": "Bình Thuận",
      "country": "Việt Nam"
    },
    "status": "available",
    "rating": 5,
    "totalReviews": 2
  }
];
  const roomsResult = await db.collection('rooms').insertMany(
    roomsData.map((room) => ({
      ...room,
      approvalStatus: 'approved',
      hostId,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  );
  const roomIds = Object.values(roomsResult.insertedIds);

  // Bổ sung tỉnh/alias/tọa độ cho 24 phòng gốc để tìm theo tên tỉnh mới vẫn ra
  for (let idx = 0; idx < roomsData.length; idx++) {
    const raw = roomsData[idx] as any;
    const match =
      findProvince(raw.address.city) ||
      PROVINCES.find((p) =>
        p.aliases.some((a) => a === raw.address.city || a === raw.address.district),
      );
    if (!match) continue;
    await db.collection('rooms').updateOne(
      { _id: roomIds[idx] },
      {
        $set: {
          'address.province': match.name,
          'address.canonicalProvince': match.canonical,
          'address.aliases': match.aliases,
          'address.coordinates': { lat: match.lat, lng: match.lng },
        },
      },
    );
  }

  console.log(`🏡 Đang tạo thêm ${PROVINCES.length * 5} homestay (mỗi tỉnh 5 phòng, ảnh và tọa độ thật)...`);
  const generatedReviews: Array<{
    roomIndex: number;
    customerId: any;
    rating: number;
    comment: string;
  }> = [];
  const generatedRooms = PROVINCES.flatMap((province) =>
    Array.from({ length: 5 }, (_, i) => {
      for (let r = 0; r < 4; r++) {
        generatedReviews.push({
          roomIndex: roomIds.length + PROVINCES.indexOf(province) * 5 + i,
          customerId: guestIds[(i * 4 + r + PROVINCES.indexOf(province)) % guestIds.length],
          rating: [5, 5, 4, 5][(i + r + province.name.length) % 4],
          comment: reviewComment(province.capital, i * 4 + r + province.name.length),
        });
      }
      return {
        name: roomName(province, i),
        description: roomDescription(province, i),
        roomType: roomType(i),
        pricePerNight: roomPrice(province, i),
        capacity: [2, 4, 3, 6, 2][i],
        bedroomCount: [1, 2, 2, 3, 1][i],
        bathroomCount: [1, 1, 2, 2, 1][i],
        amenities: roomAmenities(province, i),
        images: roomImages(province, i),
        address: {
          street: `Trung tâm ${province.capital}`,
          district: province.capital,
          city: province.name,
          province: province.name,
          canonicalProvince: province.canonical,
          aliases: province.aliases,
          coordinates: { lat: province.lat, lng: province.lng },
          country: 'Việt Nam',
        },
        status: 'available',
        rating: 4.5,
        totalReviews: 4,
      };
    }),
  );
  const generatedResult = await db.collection('rooms').insertMany(
    generatedRooms.map((room) => ({
      ...room,
      approvalStatus: 'approved',
      hostId,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  );
  const allRoomIds = [...roomIds, ...Object.values(generatedResult.insertedIds)];

  console.log('📝 Đang tạo đánh giá mẫu cho từng phòng...');
  const reviewsData = [
  {
    "roomIndex": 0,
    "rating": 5,
    "comment": "Trải nghiệm tuyệt vời! View thung lũng rất đẹp, chủ nhà nhiệt tình chu đáo."
  },
  {
    "roomIndex": 0,
    "rating": 5,
    "comment": "Căn nhà gỗ rất ấm cúng, bếp có sẵn đồ dùng nấu ăn, nhất định sẽ quay lại!"
  },
  {
    "roomIndex": 1,
    "rating": 5,
    "comment": "Vị trí đắc địa ngay phố cổ, bước chân ra là có phở ngon và cà phê trứng."
  },
  {
    "roomIndex": 1,
    "rating": 5,
    "comment": "Căn hộ yên tĩnh, wifi ổn, gần nhiều quán ăn ngon. Rất hợp chuyến công tác."
  },
  {
    "roomIndex": 2,
    "rating": 5,
    "comment": "Nhìn ra ruộng bậc thang, buổi sáng mây phủ rất đẹp. Chủ nhà nhiệt tình."
  },
  {
    "roomIndex": 2,
    "rating": 5,
    "comment": "Cabin gỗ ấm, đêm có lửa trại. Đi bộ ra bản Mường Hoa khoảng 10 phút."
  },
  {
    "roomIndex": 3,
    "rating": 5,
    "comment": "Studio sáng sủa, cách phố đi bộ vài phút. Nhân viên hỗ trợ nhanh chóng."
  },
  {
    "roomIndex": 3,
    "rating": 4,
    "comment": "Gần biển, ban công ngắm hoàng hôn tuyệt. Phòng mát và sạch sẽ."
  },
  {
    "roomIndex": 4,
    "rating": 5,
    "comment": "Không gian riêng tư, hồ bơi sạch, cách bãi biển vài phút. Đáng tiền."
  },
  {
    "roomIndex": 4,
    "rating": 5,
    "comment": "Sân hiên ngắm hoàng hôn đẹp, bếp đầy đủ. Kỳ nghỉ rất thư giãn."
  },
  {
    "roomIndex": 5,
    "rating": 5,
    "comment": "Sân vườn xanh mát, chủ nhà thân thiện. Đèn lồng buổi tối rất đẹp."
  },
  {
    "roomIndex": 5,
    "rating": 5,
    "comment": "Đi bộ tới Chùa Cầu 5 phút, nhà cổ rất có hồn. Sáng sớm yên tĩnh."
  },
  {
    "roomIndex": 6,
    "rating": 5,
    "comment": "View đồi thông rất đẹp, sáng sớm có sương nhẹ. Bếp đầy đủ, chủ nhà chu đáo."
  },
  {
    "roomIndex": 6,
    "rating": 4,
    "comment": "Phòng ấm cúng, cách Hồ Tuyền Lâm không xa. Check-in nhanh, sẽ quay lại."
  },
  {
    "roomIndex": 7,
    "rating": 5,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Hanoi Tay Ho Standard"
  },
  {
    "roomIndex": 7,
    "rating": 5,
    "comment": "Vị trí trung tâm, đi bộ ra phố cổ rất tiện. Phòng sạch, giường êm."
  },
  {
    "roomIndex": 8,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Dalat Forest Glass House"
  },
  {
    "roomIndex": 8,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Dalat Forest Glass House"
  },
  {
    "roomIndex": 9,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Dalat Cosy Attic"
  },
  {
    "roomIndex": 9,
    "rating": 4,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Dalat Cosy Attic"
  },
  {
    "roomIndex": 10,
    "rating": 5,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Hanoi Old Quarter Loft"
  },
  {
    "roomIndex": 10,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Hanoi Old Quarter Loft"
  },
  {
    "roomIndex": 11,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Hanoi West Lake View"
  },
  {
    "roomIndex": 11,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Hanoi West Lake View"
  },
  {
    "roomIndex": 12,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Sa Pa Terrace Homestay"
  },
  {
    "roomIndex": 12,
    "rating": 4,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Sa Pa Terrace Homestay"
  },
  {
    "roomIndex": 13,
    "rating": 5,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Sapa Wooden Cabin"
  },
  {
    "roomIndex": 13,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Sapa Wooden Cabin"
  },
  {
    "roomIndex": 14,
    "rating": 5,
    "comment": "Sân vườn mát, cách Đại Nội gần. Phòng sạch sẽ, chủ nhà thân thiện."
  },
  {
    "roomIndex": 14,
    "rating": 5,
    "comment": "Ngồi hiên uống trà buổi sáng rất thích. Đi lại trong phố cổ tiện lợi."
  },
  {
    "roomIndex": 15,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Hoi An Riverside Suite"
  },
  {
    "roomIndex": 15,
    "rating": 4,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Hoi An Riverside Suite"
  },
  {
    "roomIndex": 16,
    "rating": 5,
    "comment": "View biển Mỹ Khê đẹp, hồ bơi riêng, cả gia đình đều thích."
  },
  {
    "roomIndex": 16,
    "rating": 5,
    "comment": "Phòng rộng, nội thất mới, bước ra là bãi biển. Rất đáng ở lại."
  },
  {
    "roomIndex": 17,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Nha Trang Coral Studio"
  },
  {
    "roomIndex": 17,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Nha Trang Coral Studio"
  },
  {
    "roomIndex": 18,
    "rating": 5,
    "comment": "Ở hai đêm, mọi thứ đúng như mô tả. Phòng sạch, check-in nhanh. — Phu Quoc Sunset Villa"
  },
  {
    "roomIndex": 18,
    "rating": 4,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Phu Quoc Sunset Villa"
  },
  {
    "roomIndex": 19,
    "rating": 5,
    "comment": "Chủ nhà thân thiện, phản hồi tin nhắn rất nhanh. Sẽ giới thiệu bạn bè. — Phu Quoc Palm Bungalow"
  },
  {
    "roomIndex": 19,
    "rating": 5,
    "comment": "Không gian yên tĩnh, tiện nghi đầy đủ, giá rất hợp lý. — Phu Quoc Palm Bungalow"
  },
  {
    "roomIndex": 20,
    "rating": 5,
    "comment": "Ban công nhìn vịnh, sáng sớm thuyền ra khơi rất đẹp. Phòng sạch."
  },
  {
    "roomIndex": 20,
    "rating": 5,
    "comment": "Chỗ ở yên tĩnh, gần bãi tắm. Chủ nhà giúp đặt xe và tour rất chu đáo."
  },
  {
    "roomIndex": 21,
    "rating": 5,
    "comment": "Phòng sạch, tiện nghi đầy đủ, ban công ngắm vịnh rất đã."
  },
  {
    "roomIndex": 21,
    "rating": 4,
    "comment": "View Hạ Long tuyệt vời, sáng sớm sương phủ. Nhân viên hỗ trợ nhanh."
  },
  {
    "roomIndex": 22,
    "rating": 5,
    "comment": "Trung tâm, đi lại tiện, căn hộ hiện đại và yên tĩnh. Wifi mạnh."
  },
  {
    "roomIndex": 22,
    "rating": 5,
    "comment": "Gần nhà hát và quán cà phê, check-in nhanh, không gian rất sạch."
  },
  {
    "roomIndex": 23,
    "rating": 5,
    "comment": "Phòng rộng, sáng sủa, sáng sớm đi đồi cát ngắm bình minh rất đẹp."
  },
  {
    "roomIndex": 23,
    "rating": 5,
    "comment": "Gần đồi cát và biển, hồ bơi sạch, rất hợp kỳ nghỉ dưỡng."
  }
];
  const allReviewsData = [
    ...reviewsData.map((review) => ({
      customerId,
      roomId: roomIds[review.roomIndex],
      rating: review.rating,
      comment: review.comment,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...generatedReviews.map((review) => ({
      customerId: review.customerId,
      roomId: allRoomIds[review.roomIndex],
      rating: review.rating,
      comment: review.comment,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  ];
  if (allReviewsData.length) {
    await db.collection('reviews').insertMany(allReviewsData);

    // Cập nhật điểm trung bình và số đánh giá trên từng phòng
    for (const roomId of allRoomIds) {
      const all = await db.collection('reviews').find({ roomId }).toArray();
      const avg = all.length
        ? Number((all.reduce((sum, r) => sum + r.rating, 0) / all.length).toFixed(1))
        : 5;
      await db.collection('rooms').updateOne(
        { _id: roomId },
        { $set: { rating: avg, totalReviews: all.length, updatedAt: new Date() } },
      );
    }
  }

  console.log('📅 Đang tạo đơn đặt phòng mẫu...');
  const bookingInfo = {
  "roomIndex": 0,
  "totalGuests": 2,
  "numberOfNights": 3,
  "totalPrice": 2850000,
  "status": "cancelled",
  "paymentStatus": "refunded",
  "note": "Yêu cầu phòng chuẩn bị thêm 2 chai nước khoáng"
};
  if (bookingInfo) {
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 7);
    const checkOut = new Date();
    checkOut.setDate(checkOut.getDate() + 10);
    await db.collection('bookings').insertOne({
      customerId,
      roomId: roomIds[bookingInfo.roomIndex] || roomIds[0],
      checkInDate: checkIn,
      checkOutDate: checkOut,
      totalGuests: bookingInfo.totalGuests,
      numberOfNights: bookingInfo.numberOfNights,
      totalPrice: bookingInfo.totalPrice,
      status: bookingInfo.status,
      paymentStatus: bookingInfo.paymentStatus,
      note: bookingInfo.note,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  console.log('🎟️ Đang tạo mã giảm giá mẫu...');
  await db.collection('vouchers').insertOne({
    code: 'GIAM10',
    discountPercent: 10,
    maxDiscount: 500000,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('🎉 Seed hoàn tất!');
  console.log('----------------------------------------------------');
  console.log('Tài khoản mẫu:');
  console.log('👉 Admin:    admin@homestay.com    / 123456');
  console.log('👉 Host:     host@homestay.com     / 123456');
  console.log('👉 Customer: customer@homestay.com / 123456');
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Lỗi khi seed dữ liệu:', err);
  process.exit(1);
});
