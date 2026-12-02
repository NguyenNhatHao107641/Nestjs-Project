/**
 * Dữ liệu 64 đầu địa danh tỉnh/thành (63 tỉnh cũ theo danh sách trước 2025 + Huế theo tên mới).
 * Tọa độ: Wikipedia; `image` là ảnh danh lam tham khảo, KHÔNG dùng làm ảnh phòng
 * (ảnh phòng lấy ngẫu nhiên từ Unsplash trong catalog.ts).
 * `canonical` là tỉnh/thành sau sáp nhập 2025; `aliases` giúp tìm cả tên cũ lẫn tên mới.
 */
export type ProvinceVibe = 'mountain' | 'beach' | 'city' | 'delta' | 'heritage' | 'highland';

export interface ProvinceSeed {
  name: string;
  capital: string;
  canonical: string;
  aliases: string[];
  lat: number;
  lng: number;
  image: string;
  vibe: ProvinceVibe;
  priceBase: number;
}

const PRICE: Record<ProvinceVibe, number> = {
  mountain: 950000,
  beach: 1200000,
  city: 900000,
  delta: 750000,
  heritage: 880000,
  highland: 980000,
};

export const PROVINCES: ProvinceSeed[] = [
  {
    name: 'Bắc Giang', capital: 'Bắc Giang', canonical: 'Bắc Ninh', vibe: 'mountain',
    aliases: ['Bắc Giang', 'Bắc Ninh', 'bắc giang'],
    lat: 21.333, lng: 106.333,
    image: 'https://upload.wikimedia.org/wikipedia/commons/0/04/%C4%90%C6%B0%E1%BB%9Dng_ph%E1%BB%91_th%C3%A0nh_ph%E1%BB%91_B%E1%BA%AFc_Giang.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Bắc Kạn', capital: 'Bắc Kạn', canonical: 'Thái Nguyên', vibe: 'mountain',
    aliases: ['Bắc Kạn', 'Thái Nguyên', 'bắc kan'],
    lat: 22.167, lng: 105.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/%C4%90%E1%BB%A9c_Xu%C3%A2n%2C_tp._B%E1%BA%AFc_K%E1%BA%A1n%2C_B%E1%BA%AFc_K%E1%BA%A1n%2C_Vietnam_-_panoramio_%282%29.jpg/960px-%C4%90%E1%BB%A9c_Xu%C3%A2n%2C_tp._B%E1%BA%AFc_K%E1%BA%A1n%2C_B%E1%BA%AFc_K%E1%BA%A1n%2C_Vietnam_-_panoramio_%282%29.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Cao Bằng', capital: 'Cao Bằng', canonical: 'Cao Bằng', vibe: 'mountain',
    aliases: ['Cao Bằng', 'cao bằng'],
    lat: 22.667, lng: 106.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Ban_Gioc_-_Detian_Falls2.jpg/960px-Ban_Gioc_-_Detian_Falls2.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Hà Giang', capital: 'Hà Giang', canonical: 'Tuyên Quang', vibe: 'mountain',
    aliases: ['Hà Giang', 'Tuyên Quang', 'ha giang'],
    lat: 22.75, lng: 105.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/M%C3%A3_P%C3%AD_L%C3%A8ng%2C_Vietnam.jpg/960px-M%C3%A3_P%C3%AD_L%C3%A8ng%2C_Vietnam.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Lạng Sơn', capital: 'Lạng Sơn', canonical: 'Lạng Sơn', vibe: 'mountain',
    aliases: ['Lạng Sơn', 'lang sơn'],
    lat: 21.75, lng: 106.5,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/L%E1%BA%A1ng_S%C6%A1n_-_View_from_Phai_V%E1%BB%87_mountain_Feb_2024.jpg/960px-L%E1%BA%A1ng_S%C6%A1n_-_View_from_Phai_V%E1%BB%87_mountain_Feb_2024.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Phú Thọ', capital: 'Việt Trì', canonical: 'Phú Thọ', vibe: 'mountain',
    aliases: ['Phú Thọ', 'Việt Trì', 'phu tho'],
    lat: 21.333, lng: 105.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/%C4%90%E1%BB%81n_H%C3%B9ng.JPG/960px-%C4%90%E1%BB%81n_H%C3%B9ng.JPG',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Quảng Ninh', capital: 'Hạ Long', canonical: 'Quảng Ninh', vibe: 'beach',
    aliases: ['Quảng Ninh', 'Hạ Long', 'Cát Bà', 'cat ba', 'quang ninh'],
    lat: 21.25, lng: 107.333,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Ha_Long_Bay_in_2019.jpg/960px-Ha_Long_Bay_in_2019.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Thái Nguyên', capital: 'Thái Nguyên', canonical: 'Thái Nguyên', vibe: 'mountain',
    aliases: ['Thái Nguyên', 'thai nguyên'],
    lat: 21.667, lng: 105.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Go_Thai_Nguyen_2.jpg/960px-Go_Thai_Nguyen_2.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Tuyên Quang', capital: 'Tuyên Quang', canonical: 'Tuyên Quang', vibe: 'mountain',
    aliases: ['Tuyên Quang', 'tuyên quang'],
    lat: 22.117, lng: 105.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Tuyen_Quang_city.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Lào Cai', capital: 'Lào Cai', canonical: 'Lào Cai', vibe: 'mountain',
    aliases: ['Lào Cai', 'Sa Pa', 'sa pa', 'lao cai'],
    lat: 22.333, lng: 104.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Road_and_paddy_fields_in_Sa_Pa%2C_Vietnam%2C_20240126_1202_3586.jpg/960px-Road_and_paddy_fields_in_Sa_Pa%2C_Vietnam%2C_20240126_1202_3586.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Yên Bái', capital: 'Yên Bái', canonical: 'Lào Cai', vibe: 'mountain',
    aliases: ['Yên Bái', 'Lào Cai', 'yên bai'],
    lat: 21.5, lng: 104.667,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/%C4%90%E1%BB%93ng_T%C3%A2m%2C_tp._Y%C3%AAn_B%C3%A1i%2C_Y%C3%AAn_B%C3%A1i%2C_Vietnam_-_panoramio.jpg/960px-%C4%90%E1%BB%93ng_T%C3%A2m%2C_tp._Y%C3%AAn_B%C3%A1i%2C_Y%C3%AAn_B%C3%A1i%2C_Vietnam_-_panoramio.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Điện Biên', capital: 'Điện Biên Phủ', canonical: 'Điện Biên', vibe: 'mountain',
    aliases: ['Điện Biên', 'Điện Biên Phủ', 'diện biên'],
    lat: 21.383, lng: 103.017,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/M%C6%B0%E1%BB%9Dng_Lay_skyline.jpg/960px-M%C6%B0%E1%BB%9Dng_Lay_skyline.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Hòa Bình', capital: 'Hòa Bình', canonical: 'Phú Thọ', vibe: 'mountain',
    aliases: ['Hòa Bình', 'Phú Thọ', 'hoa binh'],
    lat: 20.333, lng: 105.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/H%C3%B2a_B%C3%ACnh_Province%2C_Kim_B%C3%B4i_District.jpg/960px-H%C3%B2a_B%C3%ACnh_Province%2C_Kim_B%C3%B4i_District.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Lai Châu', capital: 'Lai Châu', canonical: 'Lai Châu', vibe: 'mountain',
    aliases: ['Lai Châu', 'lai châu'],
    lat: 22.0, lng: 103.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lai_Ch%C3%A2u_Province_road_construction.jpg/960px-Lai_Ch%C3%A2u_Province_road_construction.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Sơn La', capital: 'Sơn La', canonical: 'Sơn La', vibe: 'mountain',
    aliases: ['Sơn La', 'sơn la'],
    lat: 21.167, lng: 104.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/S%C6%A1n_La_Dam.JPG/960px-S%C6%A1n_La_Dam.JPG',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Bắc Ninh', capital: 'Bắc Ninh', canonical: 'Bắc Ninh', vibe: 'delta',
    aliases: ['Bắc Ninh', 'bắc ninh'],
    lat: 21.083, lng: 106.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Trung_t%C3%A2m_v%C4%83n_h%C3%B3a_Kinh_B%E1%BA%AFc.jpg/960px-Trung_t%C3%A2m_v%C4%83n_h%C3%B3a_Kinh_B%E1%BA%AFc.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Hà Nam', capital: 'Phủ Lý', canonical: 'Ninh Bình', vibe: 'delta',
    aliases: ['Hà Nam', 'Ninh Bình', 'Phủ Lý', 'ha nam'],
    lat: 20.583, lng: 106.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Nh%C3%A0_Thi_%C4%91%E1%BA%A5u_H%C3%A0_Nam.jpeg/960px-Nh%C3%A0_Thi_%C4%91%E1%BA%A5u_H%C3%A0_Nam.jpeg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Hải Dương', capital: 'Hải Dương', canonical: 'Hải Phòng', vibe: 'delta',
    aliases: ['Hải Dương', 'Hải Phòng', 'hai dương'],
    lat: 20.917, lng: 106.333,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/C%C3%B4n_S%C6%A1n_-_H%E1%BA%A3i_D%C6%B0%C6%A1ng_-_panoramio.jpg/960px-C%C3%B4n_S%C6%A1n_-_H%E1%BA%A3i_D%C6%B0%C6%A1ng_-_panoramio.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Hưng Yên', capital: 'Hưng Yên', canonical: 'Hưng Yên', vibe: 'delta',
    aliases: ['Hưng Yên', 'hưng yên'],
    lat: 20.833, lng: 106.083,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/C%E1%BA%A7u_Y%C3%AAn_L%E1%BB%87nh%2C_kh%C3%A1nh_th%C3%A0nh.JPG/960px-C%E1%BA%A7u_Y%C3%AAn_L%E1%BB%87nh%2C_kh%C3%A1nh_th%C3%A0nh.JPG',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Nam Định', capital: 'Nam Định', canonical: 'Ninh Bình', vibe: 'delta',
    aliases: ['Nam Định', 'Ninh Bình', 'nam dinh'],
    lat: 20.25, lng: 106.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Tam_quan_Den_Tran.jpg/960px-Tam_quan_Den_Tran.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Ninh Bình', capital: 'Ninh Bình', canonical: 'Ninh Bình', vibe: 'heritage',
    aliases: ['Ninh Bình', 'ninh binh'],
    lat: 20.25, lng: 105.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Tam_Coc_by_Tuan_Mai_%22007%22_%288888350545%29.jpg/960px-Tam_Coc_by_Tuan_Mai_%22007%22_%288888350545%29.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Thái Bình', capital: 'Thái Bình', canonical: 'Hưng Yên', vibe: 'delta',
    aliases: ['Thái Bình', 'Hưng Yên', 'thai binh'],
    lat: 20.5, lng: 106.333,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Bao_tang_Thai_Binh.jpg/960px-Bao_tang_Thai_Binh.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Vĩnh Phúc', capital: 'Vĩnh Yên', canonical: 'Phú Thọ', vibe: 'mountain',
    aliases: ['Vĩnh Phúc', 'Phú Thọ', 'Vĩnh Yên', 'vinh phuc'],
    lat: 21.3, lng: 105.6,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C6%B0u_%C4%91i%E1%BB%87n_t%E1%BB%89nh_V%C4%A9nh_Ph%C3%BAc.jpg/960px-B%C6%B0u_%C4%91i%E1%BB%87n_t%E1%BB%89nh_V%C4%A9nh_Ph%C3%BAc.jpg',
    priceBase: PRICE['mountain'],
  },
  {
    name: 'Hà Nội', capital: 'Hà Nội', canonical: 'Hà Nội', vibe: 'city',
    aliases: ['Hà Nội', 'ha nội'],
    lat: 21.02833, lng: 105.85417,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Hanoi_skyline_with_Ba_Vi_Mountain.jpg/960px-Hanoi_skyline_with_Ba_Vi_Mountain.jpg',
    priceBase: PRICE['city'],
  },
  {
    name: 'Hải Phòng', capital: 'Hải Phòng', canonical: 'Hải Phòng', vibe: 'beach',
    aliases: ['Hải Phòng', 'hai phong'],
    lat: 20.865139, lng: 106.683833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/S%C3%B4ng_C%E1%BA%A5m_H%E1%BA%A3i_Ph%C3%B2ng_V%E1%BB%81_%C4%90%C3%AAm_n%C4%83m_2025.jpg/960px-S%C3%B4ng_C%E1%BA%A5m_H%E1%BA%A3i_Ph%C3%B2ng_V%E1%BB%81_%C4%90%C3%AAm_n%C4%83m_2025.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Hà Tĩnh', capital: 'Hà Tĩnh', canonical: 'Hà Tĩnh', vibe: 'beach',
    aliases: ['Hà Tĩnh', 'ha tinh'],
    lat: 18.333, lng: 105.9,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Thiencambeach.jpg/960px-Thiencambeach.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Nghệ An', capital: 'Vinh', canonical: 'Nghệ An', vibe: 'beach',
    aliases: ['Nghệ An', 'Vinh', 'nghệ an'],
    lat: 19.333, lng: 104.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/B%C3%A3i_bi%E1%BB%83n_C%E1%BB%ADa_L%C3%B2..jpg/960px-B%C3%A3i_bi%E1%BB%83n_C%E1%BB%ADa_L%C3%B2..jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Quảng Bình', capital: 'Đồng Hới', canonical: 'Quảng Trị', vibe: 'beach',
    aliases: ['Quảng Bình', 'Quảng Trị', 'Đồng Hới', 'quang binh'],
    lat: 17.5, lng: 106.333,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Phong_Nha-Ke_Bang_cave3.jpg/960px-Phong_Nha-Ke_Bang_cave3.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Quảng Trị', capital: 'Đông Hà', canonical: 'Quảng Trị', vibe: 'heritage',
    aliases: ['Quảng Trị', 'Đông Hà', 'quang tri'],
    lat: 16.75, lng: 107.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Th%C3%A0nh_c%E1%BB%95_Qu%E1%BA%A3ng_Tr%E1%BB%8B_Foto.jpg/960px-Th%C3%A0nh_c%E1%BB%95_Qu%E1%BA%A3ng_Tr%E1%BB%8B_Foto.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Thanh Hóa', capital: 'Thanh Hóa', canonical: 'Thanh Hóa', vibe: 'beach',
    aliases: ['Thanh Hóa', 'thanh hoa'],
    lat: 20.0, lng: 105.5,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Meli%C3%A1_Vinpearl_Thanh_H%C3%B3a.jpg/960px-Meli%C3%A1_Vinpearl_Thanh_H%C3%B3a.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Thừa Thiên Huế', capital: 'Huế', canonical: 'Huế', vibe: 'heritage',
    aliases: ['Thừa Thiên Huế', 'Huế', 'thừa thiên huế'],
    lat: 16.333, lng: 107.583,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF_nh%C3%ACn_t%E1%BB%AB_tr%C3%AAn_cao_%282%29.jpg/960px-Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF_nh%C3%ACn_t%E1%BB%AB_tr%C3%AAn_cao_%282%29.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Huế', capital: 'Huế', canonical: 'Huế', vibe: 'heritage',
    aliases: ['Huế', 'huế'],
    lat: 16.4637, lng: 107.7761,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF_nh%C3%ACn_t%E1%BB%AB_tr%C3%AAn_cao_%282%29.jpg/960px-Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF_nh%C3%ACn_t%E1%BB%AB_tr%C3%AAn_cao_%282%29.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Đắk Lắk', capital: 'Buôn Ma Thuột', canonical: 'Đắk Lắk', vibe: 'highland',
    aliases: ['Đắk Lắk', 'Buôn Ma Thuột', 'dắk lắk'],
    lat: 12.667, lng: 108.05,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Muidienvaobinhminh.jpg/960px-Muidienvaobinhminh.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Đắk Nông', capital: 'Gia Nghĩa', canonical: 'Lâm Đồng', vibe: 'highland',
    aliases: ['Đắk Nông', 'Lâm Đồng', 'Gia Nghĩa', 'dắk nông'],
    lat: 11.983, lng: 107.7,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Draysap01.JPG/960px-Draysap01.JPG',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Gia Lai', capital: 'Pleiku', canonical: 'Gia Lai', vibe: 'highland',
    aliases: ['Gia Lai', 'Pleiku', 'gia lai'],
    lat: 13.75, lng: 108.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Ho_T%27Nung_%282%29.jpg/960px-Ho_T%27Nung_%282%29.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Kon Tum', capital: 'Kon Tum', canonical: 'Quảng Ngãi', vibe: 'highland',
    aliases: ['Kon Tum', 'Quảng Ngãi', 'kon tum'],
    lat: 14.75, lng: 107.917,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Nh%C3%A0_th%E1%BB%9D_g%E1%BB%97_Kon_Tum.jpg/960px-Nh%C3%A0_th%E1%BB%9D_g%E1%BB%97_Kon_Tum.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Lâm Đồng', capital: 'Đà Lạt', canonical: 'Lâm Đồng', vibe: 'highland',
    aliases: ['Lâm Đồng', 'Đà Lạt', 'lâm dồng'],
    lat: 11.95, lng: 108.433,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Da_Lat%2C_view_to_Xuan_Huong_lake_2.jpg/960px-Da_Lat%2C_view_to_Xuan_Huong_lake_2.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Bình Định', capital: 'Quy Nhơn', canonical: 'Gia Lai', vibe: 'beach',
    aliases: ['Bình Định', 'Gia Lai', 'Quy Nhơn', 'binh dinh'],
    lat: 14.167, lng: 109.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Th%C3%A0nh_ph%E1%BB%91_Quy_Nh%C6%A1n.jpg/960px-Th%C3%A0nh_ph%E1%BB%91_Quy_Nh%C6%A1n.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Bình Thuận', capital: 'Phan Thiết', canonical: 'Lâm Đồng', vibe: 'beach',
    aliases: ['Bình Thuận', 'Lâm Đồng', 'Phan Thiết', 'binh thuận'],
    lat: 10.933, lng: 108.1,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Phan_Thiet_fishing_02.JPG/960px-Phan_Thiet_fishing_02.JPG',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Khánh Hòa', capital: 'Nha Trang', canonical: 'Khánh Hòa', vibe: 'beach',
    aliases: ['Khánh Hòa', 'Nha Trang', 'nha trang', 'khanh hoa'],
    lat: 12.25, lng: 109.2,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/PonNagarChamTowers.jpg/960px-PonNagarChamTowers.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Ninh Thuận', capital: 'Phan Rang', canonical: 'Khánh Hòa', vibe: 'beach',
    aliases: ['Ninh Thuận', 'Khánh Hòa', 'Phan Rang', 'ninh thuận'],
    lat: 11.75, lng: 108.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Po_Klong_Garai.jpg/960px-Po_Klong_Garai.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Phú Yên', capital: 'Tuy Hòa', canonical: 'Đắk Lắk', vibe: 'beach',
    aliases: ['Phú Yên', 'Đắk Lắk', 'Tuy Hòa', 'phu yên'],
    lat: 13.167, lng: 109.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/%E1%BB%A6y_ban_nh%C6%A1n_d%C3%A2n_ph%C6%B0%E1%BB%9Dng_Ph%C3%BA_Y%C3%AAn%2C_t%E1%BB%89nh_%C4%90%E1%BA%AFk_L%E1%BA%AFk.jpg/960px-%E1%BB%A6y_ban_nh%C6%A1n_d%C3%A2n_ph%C6%B0%E1%BB%9Dng_Ph%C3%BA_Y%C3%AAn%2C_t%E1%BB%89nh_%C4%90%E1%BA%AFk_L%E1%BA%AFk.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Quảng Nam', capital: 'Tam Kỳ', canonical: 'Đà Nẵng', vibe: 'heritage',
    aliases: ['Quảng Nam', 'Đà Nẵng', 'Tam Kỳ', 'Hội An', 'hội an', 'quang nam'],
    lat: 15.58333, lng: 107.91667,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/H%E1%BB%99i_An%2C_Ancient_Town%2C_2020-01_CN-06.jpg/960px-H%E1%BB%99i_An%2C_Ancient_Town%2C_2020-01_CN-06.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Quảng Ngãi', capital: 'Quảng Ngãi', canonical: 'Quảng Ngãi', vibe: 'beach',
    aliases: ['Quảng Ngãi', 'quang ngai'],
    lat: 15.0, lng: 108.667,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Wikivoyage_banner_L%C3%BD_s%C6%A1n.jpg/960px-Wikivoyage_banner_L%C3%BD_s%C6%A1n.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Đà Nẵng', capital: 'Đà Nẵng', canonical: 'Đà Nẵng', vibe: 'beach',
    aliases: ['Đà Nẵng', 'da nẵng'],
    lat: 16.06944, lng: 108.20972,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Dragon_Bridge%2C_Da_Nang_during_day_-_20230819_%28cropped%29.jpg/960px-Dragon_Bridge%2C_Da_Nang_during_day_-_20230819_%28cropped%29.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Bà Rịa - Vũng Tàu', capital: 'Vũng Tàu', canonical: 'TP. Hồ Chí Minh', vibe: 'beach',
    aliases: ['Bà Rịa - Vũng Tàu', 'TP. Hồ Chí Minh', 'Vũng Tàu', 'Bà Rịa-Vũng Tàu', 'Bà Rịa Vũng Tàu', 'ba ria - vung tau'],
    lat: 10.583, lng: 107.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Bi%E1%BB%83n_%E1%BB%9F_H%E1%BB%93_C%C3%B3c.jpg/960px-Bi%E1%BB%83n_%E1%BB%9F_H%E1%BB%93_C%C3%B3c.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Bình Dương', capital: 'Thủ Dầu Một', canonical: 'TP. Hồ Chí Minh', vibe: 'city',
    aliases: ['Bình Dương', 'TP. Hồ Chí Minh', 'Thủ Dầu Một', 'binh dương'],
    lat: 11.167, lng: 106.667,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/To%C3%A0_nh%C3%A0_g%E1%BA%A7n_Aeon_B%C3%ACnh_D%C6%B0%C6%A1ng_Canary.jpg/960px-To%C3%A0_nh%C3%A0_g%E1%BA%A7n_Aeon_B%C3%ACnh_D%C6%B0%C6%A1ng_Canary.jpg',
    priceBase: PRICE['city'],
  },
  {
    name: 'Bình Phước', capital: 'Đồng Xoài', canonical: 'Đồng Nai', vibe: 'highland',
    aliases: ['Bình Phước', 'Đồng Nai', 'Đồng Xoài', 'binh phước'],
    lat: 11.75, lng: 106.917,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/B%C3%ACnh_Ph%C6%B0%E1%BB%9Bc_landscape.jpg/960px-B%C3%ACnh_Ph%C6%B0%E1%BB%9Bc_landscape.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'Đồng Nai', capital: 'Biên Hòa', canonical: 'Đồng Nai', vibe: 'city',
    aliases: ['Đồng Nai', 'Biên Hòa', 'dồng nai'],
    lat: 11.117, lng: 107.183,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Nh%C3%A0_th%E1%BB%9D_ch%C3%ADnh_V%C4%83n_mi%E1%BA%BFu_Tr%E1%BA%A5n_Bi%C3%AAn.jpg/960px-Nh%C3%A0_th%E1%BB%9D_ch%C3%ADnh_V%C4%83n_mi%E1%BA%BFu_Tr%E1%BA%A5n_Bi%C3%AAn.jpg',
    priceBase: PRICE['city'],
  },
  {
    name: 'Tây Ninh', capital: 'Tây Ninh', canonical: 'Tây Ninh', vibe: 'highland',
    aliases: ['Tây Ninh', 'tây ninh'],
    lat: 11.333, lng: 106.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Ba_Den_Mountain_2019.jpg',
    priceBase: PRICE['highland'],
  },
  {
    name: 'TP. Hồ Chí Minh', capital: 'TP. Hồ Chí Minh', canonical: 'TP. Hồ Chí Minh', vibe: 'city',
    aliases: ['TP. Hồ Chí Minh', 'hồ chi minh'],
    lat: 10.8, lng: 106.65,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Ho_Chi_Minh_City%2C_City_Hall%2C_2020-01_CN-03.jpg/960px-Ho_Chi_Minh_City%2C_City_Hall%2C_2020-01_CN-03.jpg',
    priceBase: PRICE['city'],
  },
  {
    name: 'An Giang', capital: 'Long Xuyên', canonical: 'An Giang', vibe: 'delta',
    aliases: ['An Giang', 'Long Xuyên', 'an giang'],
    lat: 10.5, lng: 105.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mi%E1%BA%BFu_B%C3%A0_Ch%C3%BAa_X%E1%BB%A9_N%C3%BAi_Sam.jpg/960px-Mi%E1%BA%BFu_B%C3%A0_Ch%C3%BAa_X%E1%BB%A9_N%C3%BAi_Sam.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Bạc Liêu', capital: 'Bạc Liêu', canonical: 'Cà Mau', vibe: 'delta',
    aliases: ['Bạc Liêu', 'Cà Mau', 'bac liêu'],
    lat: 9.25, lng: 105.75,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Bi%E1%BB%83u_t%C6%B0%E1%BB%A3ng_c%C3%A2y_%C4%91%E1%BB%9Dn_k%C3%ACm_4_B%E1%BA%A1c_Li%C3%AAu.jpg/960px-Bi%E1%BB%83u_t%C6%B0%E1%BB%A3ng_c%C3%A2y_%C4%91%E1%BB%9Dn_k%C3%ACm_4_B%E1%BA%A1c_Li%C3%AAu.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Bến Tre', capital: 'Bến Tre', canonical: 'Vĩnh Long', vibe: 'delta',
    aliases: ['Bến Tre', 'Vĩnh Long', 'bến tre'],
    lat: 10.167, lng: 106.5,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Ham_Luong_River_from_Ham_Luong_Bridge.jpg/960px-Ham_Luong_River_from_Ham_Luong_Bridge.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Cà Mau', capital: 'Cà Mau', canonical: 'Cà Mau', vibe: 'delta',
    aliases: ['Cà Mau', 'ca mau'],
    lat: 9.083, lng: 105.083,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/B%E1%BA%A1c_Li%C3%AAu_windpower_farm.jpg/960px-B%E1%BA%A1c_Li%C3%AAu_windpower_farm.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Đồng Tháp', capital: 'Cao Lãnh', canonical: 'Đồng Tháp', vibe: 'delta',
    aliases: ['Đồng Tháp', 'Cao Lãnh', 'dồng thap'],
    lat: 10.667, lng: 105.667,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/C%E1%BA%A7u_Cao_L%C3%A3nh.jpg/960px-C%E1%BA%A7u_Cao_L%C3%A3nh.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Hậu Giang', capital: 'Vị Thanh', canonical: 'Cần Thơ', vibe: 'delta',
    aliases: ['Hậu Giang', 'Cần Thơ', 'Vị Thanh', 'hậu giang'],
    lat: 9.783, lng: 105.467,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Th%C3%A1p_%C4%90%E1%BB%93ng_H%E1%BB%93_%E1%BB%9F_V%E1%BB%8B_Thanh.jpg/960px-Th%C3%A1p_%C4%90%E1%BB%93ng_H%E1%BB%93_%E1%BB%9F_V%E1%BB%8B_Thanh.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Kiên Giang', capital: 'Rạch Giá', canonical: 'An Giang', vibe: 'beach',
    aliases: ['Kiên Giang', 'An Giang', 'Rạch Giá', 'Phú Quốc', 'phu quoc', 'kiên giang'],
    lat: 10.0, lng: 105.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Ca_ba_hon.jpg/960px-Ca_ba_hon.jpg',
    priceBase: PRICE['beach'],
  },
  {
    name: 'Long An', capital: 'Tân An', canonical: 'Tây Ninh', vibe: 'delta',
    aliases: ['Long An', 'Tây Ninh', 'Tân An', 'long an'],
    lat: 10.667, lng: 106.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/R%E1%BA%A1p_Long_An_%E1%BB%9F_Ph%C6%B0%E1%BB%9Dng_2%2C_Th%C3%A0nh_ph%E1%BB%91_T%C3%A2n_An.jpg/960px-R%E1%BA%A1p_Long_An_%E1%BB%9F_Ph%C6%B0%E1%BB%9Dng_2%2C_Th%C3%A0nh_ph%E1%BB%91_T%C3%A2n_An.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Sóc Trăng', capital: 'Sóc Trăng', canonical: 'Cần Thơ', vibe: 'heritage',
    aliases: ['Sóc Trăng', 'Cần Thơ', 'soc trăng'],
    lat: 9.667, lng: 105.833,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Chua_soc_trang.jpg/960px-Chua_soc_trang.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Tiền Giang', capital: 'Mỹ Tho', canonical: 'Đồng Tháp', vibe: 'delta',
    aliases: ['Tiền Giang', 'Đồng Tháp', 'Mỹ Tho', 'tiền giang'],
    lat: 10.417, lng: 106.167,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Cangmytho.jpg/960px-Cangmytho.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Trà Vinh', capital: 'Trà Vinh', canonical: 'Vĩnh Long', vibe: 'heritage',
    aliases: ['Trà Vinh', 'Vĩnh Long', 'tra vinh'],
    lat: 9.833, lng: 106.25,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/%C4%90%C6%B0%E1%BB%9Dng_Ph%E1%BA%A1m_Ng%C5%A9_L%C3%A3o_%E1%BB%9F_Tr%C3%A0_Vinh.jpg/960px-%C4%90%C6%B0%E1%BB%9Dng_Ph%E1%BA%A1m_Ng%C5%A9_L%C3%A3o_%E1%BB%9F_Tr%C3%A0_Vinh.jpg',
    priceBase: PRICE['heritage'],
  },
  {
    name: 'Vĩnh Long', capital: 'Vĩnh Long', canonical: 'Vĩnh Long', vibe: 'delta',
    aliases: ['Vĩnh Long', 'vinh long'],
    lat: 10.167, lng: 106.0,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bu%E1%BB%95i_chi%E1%BB%81u_th%C3%A0nh_ph%E1%BB%91_V%C4%A9nh_Long.jpg/960px-Bu%E1%BB%95i_chi%E1%BB%81u_th%C3%A0nh_ph%E1%BB%91_V%C4%A9nh_Long.jpg',
    priceBase: PRICE['delta'],
  },
  {
    name: 'Cần Thơ', capital: 'Cần Thơ', canonical: 'Cần Thơ', vibe: 'delta',
    aliases: ['Cần Thơ', 'cần thơ'],
    lat: 10.033, lng: 105.783,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Can-tho-tuonglamphotos.jpg/960px-Can-tho-tuonglamphotos.jpg',
    priceBase: PRICE['delta'],
  },
];

/** Tất cả tên có thể dùng để tìm kiếm (tên cũ, tên mới, tên không dấu). */
export function provinceAliases(): string[] {
  return Array.from(new Set(PROVINCES.flatMap((p) => p.aliases)));
}

/** Tìm tỉnh theo tên đầy đủ hoặc alias, không phân biệt dấu/chữ hoa. */
export function findProvince(value: string): ProvinceSeed | undefined {
  const key = value.trim().toLowerCase();
  // Ưu tiên tên tỉnh / thủ phủ khớp chính xác, rồi mới tới alias.
  // Tránh gán phòng Đà Nẵng vào Quảng Nam chỉ vì Quảng Nam có alias "Đà Nẵng".
  const exact = PROVINCES.find((p) =>
    [p.name, p.capital].some((x) => x.toLowerCase() === key),
  );
  if (exact) return exact;
  return PROVINCES.find((p) => p.aliases.some((a) => a.toLowerCase() === key));
}
