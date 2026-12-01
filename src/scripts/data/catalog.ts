import type { ProvinceSeed, ProvinceVibe } from './provinces.js';

/** Ảnh homestay/nội thất ngẫu nhiên từ Unsplash (đã kiểm tra truy cập). */
export const UNSPLASH_POOL: string[] = [
  'photo-1582719478250-c89cae4dc85b',
  'photo-1566073771259-6a8506099945',
  'photo-1590490360182-c33d57733427',
  'photo-1591088398332-8a7791972843',
  'photo-1600585154340-be6161a56a0c',
  'photo-1568605114967-8130f3a36994',
  'photo-1560448204-e02f11c3d0e2',
  'photo-1512918728675-ed5a9ecdebfd',
  'photo-1520250497591-112f2f40a3f4',
  'photo-1512917774080-9991f1c4c750',
  'photo-1600596542815-ffad4c1539a9',
  'photo-1502672260266-1c1ef2d93688',
  'photo-1580587771525-78b9dba3b914',
  'photo-1600585154526-990dced4db0d',
  'photo-1600047509807-ba8f99d2cdde',
  'photo-1522708323590-d24dbb6b0267',
  'photo-1570129477492-45c003edd2be',
  'photo-1583608205776-bfd35f0d9f83',
  'photo-1613977257363-707ba9348227',
  'photo-1613490493576-7fde63acd811',
  'photo-1499793983690-e29da59ef1c2',
  'photo-1505693416388-ac5ce068fe85',
  'photo-1600607687939-ce8a6c25118c',
  'photo-1600566753086-00f18fb6b3ea',
  'photo-1600573472591-ee6b68d14c68',
  'photo-1600210492486-724fe5c67fb0',
  'photo-1449158743715-0a90ebb6d2d8',
  'photo-1510798831971-661eb04b3739',
  'photo-1484154218962-a197022b5858',
  'photo-1600607687920-4e2a09cf159d',
];

const NAME_PATTERNS: Record<ProvinceVibe, string[]> = {
  mountain: [
    '%s Cloud View Homestay', '%s Pine Hill Villa', '%s Terrace Cabin',
    '%s Misty Morning Suite', '%s Mountain Garden House',
  ],
  beach: [
    '%s Sea Breeze Studio', '%s Sunset Beach Bungalow', '%s Ocean Front Villa',
    '%s Coral Homestay', '%s Azure Bay Suite',
  ],
  city: [
    '%s Skyline Apartment', '%s Heritage Loft', '%s Riverside Suite',
    '%s Central Studio', '%s Old Town House',
  ],
  delta: [
    '%s Orchard Homestay', '%s Riverside Bungalow', '%s Mekong Garden Villa',
    '%s Countryside Suite', '%s Waterfront House',
  ],
  heritage: [
    '%s Ancient House', '%s Courtyard Homestay', '%s Heritage Villa',
    '%s Temple View Suite', '%s Old Quarter Studio',
  ],
  highland: [
    '%s Coffee Farm Stay', '%s Highland Cabin', '%s Waterfall Villa',
    '%s Valley View Homestay', '%s Pine Forest Suite',
  ],
};

const DESCRIPTIONS: Record<ProvinceVibe, string[]> = {
  mountain: [
    'Ẩn mình giữa đồi núi %s, ngôi nhà gỗ có ban công ngắm mây và bình minh, buổi tối nghe tiếng suối và lửa trại ấm áp.',
    'Homestay trên sườn đồi %s, tầm nhìn thung lũng thông thoáng, bếp đầy đủ và lối đi riêng ra vườn rau của chủ nhà.',
    'Căn cabin nhỏ giữa rừng ở %s, sáng sớm có sương, tối ngắm sao. Phù hợp cặp đôi hoặc nhóm bạn nhỏ muốn tách khỏi phố.',
    'Villa đồi núi tại %s với sân hiên rộng, nơi bạn uống trà sáng sớm và ngắm toàn cảnh dãy núi xa.',
    'Nhà sàn truyền thống ở %s, giữ nét kiến trúc bản địa nhưng có đầy đủ tiện nghi hiện đại cho một kỳ nghỉ thoải mái.',
  ],
  beach: [
    'Cách bãi biển %s vài phút đi bộ, phòng sáng sủa với ban công ngắm hoàng hôn và tiếng sóng mỗi tối.',
    'Bungalow ven biển %s, sân hiên hướng biển, hồ bơi nhỏ và bếp nấu hải sản sau chuyến đi chợ.',
    'Biệt thự hướng biển tại %s, phòng rộng, nội thất mới, bước ra là cát trắng và nước xanh trong.',
    'Homestay gần bãi tắm %s, chủ nhà hỗ trợ thuê xe và gợi ý quán hải sản ngon, check-in nhanh chóng.',
    'Suite view vịnh ở %s, buổi sáng thuyền ra khơi, buổi chiều nắng xuống mặt nước rất đẹp.',
  ],
  city: [
    'Căn hộ hiện đại giữa lòng %s, đi bộ tới nhà hát, quán cà phê và phố đi bộ, cửa sổ nhìn ra skyline thành phố.',
    'Loft phong cách Indochine tại %s, bước chân ra là phố cổ, sáng sớm tiếng chợ, tối đèn lồng rực rỡ.',
    'Suite bên sông ở %s, ban công ngắm cầu và nhịp sống thành phố, bên trong yên tĩnh và cách âm tốt.',
    'Studio trung tâm %s tiện nghi đầy đủ, giường êm, wifi mạnh, phù hợp cả công tác lẫn du lịch ngắn ngày.',
    'Nhà phố cổ ở %s với sân nhỏ và kiến trúc giao thoa, mang lại cảm giác ở nhà nhưng vẫn ngay trung tâm.',
  ],
  delta: [
    'Nhà vườn giữa miền sông nước %s, sáng sớm nghe tiếng chim, chiều ngồi hiên uống trà và ngắm ruộng lúa.',
    'Bungalow ven sông ở %s, có vườn trái cây và xuồng nhỏ cho khách muốn đi dạo kênh rạch cùng chủ nhà.',
    'Villa sân vườn tại %s, hồ bơi nhỏ, bếp đầy đủ và không gian yên tĩnh để nghỉ ngơi cả ngày.',
    'Homestay đồng quê %s, gần chợ phiên và đình làng, thích hợp cho chuyến đi chậm và khám phá ẩm thực địa phương.',
    'Ngôi nhà ven kênh ở %s có ban công hướng nước, tối lên đèn rất thơ, chủ nhà nấu món miền Tây cho khách thử.',
  ],
  heritage: [
    'Ngôi nhà cổ ở %s giữ nét kiến trúc truyền thống, sân vườn nhỏ, đi bộ vài phút tới di tích và chợ cũ.',
    'Homestay trong khu phố cổ %s, hiên rộng, đèn lồng buổi tối và mùi cà phê sáng sớm rất dễ chịu.',
    'Villa sân đình ở %s, nơi bạn ngắm mái ngói âm dương, uống trà và nghe kể chuyện làng nghề từ chủ nhà.',
    'Suite nhìn ra tháp cổ tại %s, nội thất ấm cúng, vị trí thuận tiện để đi bộ tham quan toàn bộ phố cổ.',
    'Studio gần chùa cổ ở %s, sáng sớm yên tĩnh, tối có đèn lồng và tiếng chuông gió nhẹ nhàng.',
  ],
  highland: [
    'Farm stay giữa đồn cà phê ở %s, sáng sớm ngửi mùi cà phê rang, tối ngồi bên bếp lửa và trò chuyện với chủ nhà.',
    'Cabin gỗ giữa rừng thông %s, có suối nhỏ gần nhà, đêm lạnh và bầu trời đầy sao.',
    'Villa gần thác nước ở %s, sân hiên rộng nhìn ra thung lũng, tiếng nước chảy dễ ngủ.',
    'Homestay trên đồi ở %s, trồng rau và hoa trong vườn, khách có thể tự hái và nấu bếp cùng chủ nhà.',
    'Suite view thung lũng %s, phòng ấm, cà phê rang xay tại chỗ và đường đi bộ ra điểm ngắm cảnh gần nhất.',
  ],
};

const AMENITIES: Record<ProvinceVibe, string[]> = {
  mountain: ['Wifi tốc độ cao', 'Máy nước nóng', 'Ban công ngắm núi', 'Bếp đầy đủ', 'Chỗ đỗ xe', 'Cà phê miễn phí'],
  beach: ['Wifi tốc độ cao', 'Điều hòa', 'Ban công hướng biển', 'Hồ bơi', 'Bếp nhỏ', 'Chỗ đỗ xe'],
  city: ['Wifi tốc độ cao', 'Điều hòa', 'Smart TV', 'Tủ lạnh', 'Bếp nhỏ', 'Thang máy'],
  delta: ['Wifi tốc độ cao', 'Sân vườn', 'Bếp đầy đủ', 'Xe đạp miễn phí', 'Chỗ đỗ xe', 'Máy nước nóng'],
  heritage: ['Wifi tốc độ cao', 'Điều hòa', 'Sân vườn', 'Bếp nhỏ', 'Xe đạp miễn phí', 'Máy nước nóng'],
  highland: ['Wifi tốc độ cao', 'Máy nước nóng', 'Bếp đầy đủ', 'Sân hiên', 'Cà phê rang xay', 'Chỗ đỗ xe'],
};

/** {place} sẽ được thay bằng tên địa danh/capital của tỉnh. */
export const REVIEW_TEMPLATES: string[] = [
  'Phòng sạch sẽ, đúng như mô tả. Vị trí ở {place} rất thuận tiện đi lại, chủ nhà phản hồi tin nhắn nhanh.',
  'Ở hai đêm cùng gia đình, các bé thích sân vườn. Sáng sớm ở {place} mát và yên tĩnh, nhất định quay lại.',
  'View từ ban công đẹp, buổi chiều ngồi uống cà phê rất thích. {place} có nhiều quán ăn ngon gần nhà.',
  'Check-in nhanh, bếp đầy đủ dụng cụ, giường êm. Chủ nhà còn gợi ý lịch trình khám phá {place} rất hữu ích.',
  'Không gian riêng tư, wifi ổn định để làm việc. Từ homestay đi bộ ra trung tâm {place} khoảng mười phút.',
  'Chủ nhà thân thiện, chuẩn bị cả trái cây và nước uống. Kỳ nghỉ ở {place} nhẹ nhàng và đáng nhớ.',
  'Phòng mới, nội thất gọn gàng, nhà vệ sinh sạch. Đặt phòng qua HD Home rất nhanh, không có sự cố gì.',
  'Đêm ở {place} yên tĩnh, sáng sớm có tiếng chim và không khí trong lành. Rất hợp để nghỉ cuối tuần.',
  'Gần các điểm tham quan chính, đi lại dễ dàng. Giá phòng hợp lý so với chất lượng dịch vụ.',
  'Tôi đi một mình, cảm thấy an toàn và thoải mái. Chủ nhà chỉ đường đi chợ và bến xe rất tận tâm.',
  'Bạn bè đều khen ảnh thật giống thực tế. Bữa sáng có cà phê và bánh địa phương, rất ấm.',
  'Một trải nghiệm tuyệt vời ở {place}. Phòng rộng hơn tưởng tượng, ban công ngắm cảnh đẹp.',
  'Đặt vào mùa cao điểm mà vẫn giữ đúng phòng, không bị hủy. HD Home hiển thị lịch trống rất rõ.',
  'Hồ bơi sạch, khu vực BBQ tiện lợi, cả nhóm tụ họp rất vui. Sẽ giới thiệu cho bạn bè.',
  'Đi lại trong {place} thuận tiện, có chỗ đỗ xe ngay cổng. Nhân viên hỗ trợ khi cần rất nhanh.',
  'Nhà có bếp nên tự nấu được, gia vị và dụng cụ đều có sẵn. Tiết kiệm kha khá cho chuyến đi dài.',
  'Đánh giá 5 sao xứng đáng. Từ lúc đặt đến lúc trả phòng mọi thứ đều rõ ràng, không phát sinh chi phí.',
  'Phòng hướng sáng, giặt đồ được phơi trên sân hiên. Ở {place} mấy ngày mà không muốn về.',
  'Chủ nhà chia sẻ nhiều mẹo du lịch địa phương, nhờ vậy chuyến đi của chúng tôi hay hơn dự kiến.',
  'Chất lượng giữ nguyên qua các lần ở. Đây là địa chỉ tin cậy khi tôi quay lại {place}.',
];

/** 24 khách mẫu có ảnh chân dung thật (randomuser.me), dùng để seeded reviews có avatar. */
const GUEST_NAMES = [
  'Nguyễn Thị Lan', 'Trần Văn Minh', 'Lê Thị Hồng', 'Phạm Đức Anh',
  'Hoàng Thị Thu', 'Vũ Văn Hùng', 'Đặng Thị Mai', 'Bùi Quang Huy',
  'Ngô Thị Ngọc', 'Dương Văn Thành', 'Lý Thị Kim', 'Đỗ Minh Tuấn',
  'Trịnh Thị Diệu', 'Hồ Văn Long', 'Nguyễn Thị Yến', 'Mạc Đức Trung',
  ' Cao Thị Nga', 'Đoàn Văn Hải', 'Thân Thị Quỳnh', 'Lâm Văn Tài',
  'Tô Thị Phương', 'Phan Văn Khoa', 'Đinh Thị Hiền', 'Sầm Văn Đạt',
];

export interface SeedGuest {
  email: string;
  fullName: string;
  phoneNumber: string;
  avatar: string;
}

export const GUESTS: SeedGuest[] = GUEST_NAMES.map((fullName, i) => ({
  email: `guest${String(i + 1).padStart(2, '0')}@homestay.com`,
  fullName: fullName.trim(),
  phoneNumber: `09${String(10 + i).padStart(2, '0')}${String(1000 + i).padStart(4, '0')}`,
  avatar: `https://randomuser.me/api/portraits/${i % 3 === 0 ? 'women' : 'men'}/${(i % 90) + 1}.jpg`,
}));

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export function roomName(province: ProvinceSeed, index: number): string {
  return pick(NAME_PATTERNS[province.vibe], index).replace('%s', province.name);
}

export function roomDescription(province: ProvinceSeed, index: number): string {
  return pick(DESCRIPTIONS[province.vibe], index).replace(/%s/g, province.capital);
}

export function roomAmenities(province: ProvinceSeed, index: number): string[] {
  const base = AMENITIES[province.vibe];
  return [...base.slice(0, 4 + (index % 3)), pick(base, index + 3)];
}

export function roomImages(province: ProvinceSeed, index: number): string[] {
  // Ảnh homestay ngẫu nhiên (không dùng ảnh danh lam vì dễ bị nhầm là ảnh phòng).
  const seed = index * 7 + province.name.length * 3;
  const first = seed % UNSPLASH_POOL.length;
  const second = (first + 13 + (index % 5)) % UNSPLASH_POOL.length;
  return [first, second].map(
    (i) => `https://images.unsplash.com/${UNSPLASH_POOL[i]}?auto=format&fit=crop&w=800&h=600&q=80`,
  );
}

export function roomPrice(province: ProvinceSeed, index: number): number {
  const factor = [0.78, 1, 1.28, 0.92, 1.55][index % 5];
  return Math.round((province.priceBase * factor) / 10000) * 10000;
}

export function roomType(index: number): string {
  return ['entire_homestay', 'standard', 'suite', 'deluxe', 'villa'][index % 5];
}

export function reviewComment(place: string, index: number): string {
  return pick(REVIEW_TEMPLATES, index)
    .replace(/%s/g, place)
    .replace(/\{place\}/g, place);
}
