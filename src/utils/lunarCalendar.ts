// Astronomical Vietnamese Lunar Calendar (Hồ Ngọc Đức algorithm, UTC+7)

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  jd: number;
  monthLength: number;
}

export interface GioHoangDaoItem {
  chi: string;
  timeRange: string;
  isHoangDao: boolean;
  starName: string;
}

export interface LunarDetails {
  solarDate: Date;
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  dayOfWeekIndex: number; // 0 = Chủ Nhật ... 6 = Thứ Bảy
  dayOfWeekName: string;
  lunar: LunarDate;
  canChiYear: string;
  zodiacAnimal: string;
  canChiMonth: string;
  canChiDay: string;
  canChiHour: string;
  napAm: string;
  tietKhi: string;
  nextTietKhi: string;
  daysToNextTietKhi: number;
  hoangDaoStatus: 'Hoàng Đạo' | 'Hắc Đạo';
  hoangDaoStar: string;
  truc: { name: string; quality: 'Tốt' | 'Bình thường' | 'Xấu'; desc: string };
  sao28: { name: string; quality: 'Tốt' | 'Xấu' };
  gioHoangDao: GioHoangDaoItem[];
  huongXuatHanh: { hyThan: string; taiThan: string };
  tuoiXung: string[];
  viecNenLam: string[];
  viecKiengKy: string[];
  specialEvents: { title: string; type: 'lunar' | 'solar' | 'ram-mung1' }[];
  isRam: boolean;
  isMungMot: boolean;
  isSpecialLunarTaboo: string | null;
  proverb: { text: string; source: string };
}

export interface UpcomingMoonDay {
  id: string;
  kind: 'Mùng Một' | 'Ngày Rằm';
  lunarDay: 1 | 15;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  solarDate: Date;
  daysUntil: number;
  canChiDay: string;
  festivalName?: string;
}

const PI = Math.PI;

export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
export const DAY_OF_WEEK = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const GIO_RANGES = [
  '23:00 - 01:00',
  '01:00 - 03:00',
  '03:00 - 05:00',
  '05:00 - 07:00',
  '07:00 - 09:00',
  '09:00 - 11:00',
  '11:00 - 13:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
  '21:00 - 23:00',
];

export const LUNAR_MONTH_NAMES = [
  '',
  'Giêng',
  'Hai',
  'Ba',
  'Tư',
  'Năm',
  'Sáu',
  'Bảy',
  'Tám',
  'Chín',
  'Mười',
  'Một',
  'Chạp',
];

const TIET_KHI = [
  'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
  'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
  'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
  'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập',
];

const NAP_AM_60 = [
  'Hải Trung Kim (Vàng trong biển)', 'Hải Trung Kim (Vàng trong biển)',
  'Lư Trung Hỏa (Lửa trong lò)', 'Lư Trung Hỏa (Lửa trong lò)',
  'Đại Lâm Mộc (Gỗ rừng già)', 'Đại Lâm Mộc (Gỗ rừng già)',
  'Lộ Bàng Thổ (Đất ven đường)', 'Lộ Bàng Thổ (Đất ven đường)',
  'Kiếm Phong Kim (Vàng mũi kiếm)', 'Kiếm Phong Kim (Vàng mũi kiếm)',
  'Sơn Đầu Hỏa (Lửa trên núi)', 'Sơn Đầu Hỏa (Lửa trên núi)',
  'Giản Hạ Thủy (Nước khe suối)', 'Giản Hạ Thủy (Nước khe suối)',
  'Thành Đầu Thổ (Đất trên thành)', 'Thành Đầu Thổ (Đất trên thành)',
  'Bạch Lạp Kim (Vàng sáp ong)', 'Bạch Lạp Kim (Vàng sáp ong)',
  'Dương Liễu Mộc (Gỗ dương liễu)', 'Dương Liễu Mộc (Gỗ dương liễu)',
  'Tuyền Trung Thủy (Nước trong suối)', 'Tuyền Trung Thủy (Nước trong suối)',
  'Ốc Thượng Thổ (Đất nóc nhà)', 'Ốc Thượng Thổ (Đất nóc nhà)',
  'Tích Lịch Hỏa (Lửa sấm sét)', 'Tích Lịch Hỏa (Lửa sấm sét)',
  'Tùng Bách Mộc (Gỗ tùng bách)', 'Tùng Bách Mộc (Gỗ tùng bách)',
  'Trường Lưu Thủy (Nước chảy dài)', 'Trường Lưu Thủy (Nước chảy dài)',
  'Sa Trung Kim (Vàng trong cát)', 'Sa Trung Kim (Vàng trong cát)',
  'Sơn Hạ Hỏa (Lửa chân núi)', 'Sơn Hạ Hỏa (Lửa chân núi)',
  'Bình Địa Mộc (Gỗ đồng bằng)', 'Bình Địa Mộc (Gỗ đồng bằng)',
  'Bích Thượng Thổ (Đất trên vách)', 'Bích Thượng Thổ (Đất trên vách)',
  'Kim Bạch Kim (Vàng pha bạc)', 'Kim Bạch Kim (Vàng pha bạc)',
  'Phú Đăng Hỏa (Lửa đèn to)', 'Phú Đăng Hỏa (Lửa đèn to)',
  'Thiên Hà Thủy (Nước sông Ngân)', 'Thiên Hà Thủy (Nước sông Ngân)',
  'Đại Trạch Thổ (Đất đầm lầy)', 'Đại Trạch Thổ (Đất đầm lầy)',
  'Thoa Xuyến Kim (Vàng trang sức)', 'Thoa Xuyến Kim (Vàng trang sức)',
  'Tang Đố Mộc (Gỗ cây dâu)', 'Tang Đố Mộc (Gỗ cây dâu)',
  'Đại Khê Thủy (Nước khe lớn)', 'Đại Khê Thủy (Nước khe lớn)',
  'Sa Trung Thổ (Đất trong cát)', 'Sa Trung Thổ (Đất trong cát)',
  'Thiên Thượng Hỏa (Lửa trên trời)', 'Thiên Thượng Hỏa (Lửa trên trời)',
  'Thạch Lựu Mộc (Gỗ thạch lựu)', 'Thạch Lựu Mộc (Gỗ thạch lựu)',
  'Đại Hải Thủy (Nước biển lớn)', 'Đại Hải Thủy (Nước biển lớn)',
];

// 12 Hoàng Đạo / Hắc Đạo stars cycle
const NGOC_HAP_12: { name: string; isHoangDao: boolean }[] = [
  { name: 'Thanh Long', isHoangDao: true },
  { name: 'Minh Đường', isHoangDao: true },
  { name: 'Thiên Hình', isHoangDao: false },
  { name: 'Chu Tước', isHoangDao: false },
  { name: 'Kim Quỹ', isHoangDao: true },
  { name: 'Bảo Quang', isHoangDao: true },
  { name: 'Bạch Hổ', isHoangDao: false },
  { name: 'Ngọc Đường', isHoangDao: true },
  { name: 'Thiên Lao', isHoangDao: false },
  { name: 'Nguyên Vũ', isHoangDao: false },
  { name: 'Tư Mệnh', isHoangDao: true },
  { name: 'Câu Trần', isHoangDao: false },
];

// Starting chi of Thanh Long by Lunar Month (1..12)
// Tháng 1,7 -> Tý(0); Tháng 2,8 -> Dần(2); Tháng 3,9 -> Thìn(4);
// Tháng 4,10 -> Ngọ(6); Tháng 5,11 -> Thân(8); Tháng 6,12 -> Tuất(10)
const THANH_LONG_START_CHI = [0, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10];

// Giờ Hoàng Đạo indices by Day Chi (0=Tý .. 11=Hợi)
const HOANG_DAO_HOURS_BY_CHI: number[][] = [
  [0, 1, 3, 6, 8, 9],   // Tý
  [2, 3, 5, 8, 10, 11], // Sửu
  [0, 1, 4, 5, 7, 10],  // Dần
  [0, 2, 3, 6, 7, 9],   // Mão
  [2, 4, 5, 8, 9, 11],  // Thìn
  [1, 4, 6, 7, 10, 11], // Tỵ
  [0, 1, 3, 6, 8, 9],   // Ngọ
  [2, 3, 5, 8, 10, 11], // Mùi
  [0, 1, 4, 5, 7, 10],  // Thân
  [0, 2, 3, 6, 7, 9],   // Dậu
  [2, 4, 5, 8, 9, 11],  // Tuất
  [1, 4, 6, 7, 10, 11], // Hợi
];

const TRUC_12: { name: string; quality: 'Tốt' | 'Bình thường' | 'Xấu'; desc: string; good: string[]; bad: string[] }[] = [
  { name: 'Kiến', quality: 'Bình thường', desc: 'Tốt cho xuất hành, nhậm chức; tránh động thổ lớn.', good: ['Xuất hành', 'Nhậm chức', 'Cầu tài'], bad: ['Động thổ', 'Đào giếng'] },
  { name: 'Trừ', quality: 'Tốt', desc: 'Giải trừ tai ách, dọn dẹp, chữa bệnh rất tốt.', good: ['Cúng bái', 'Chữa bệnh', 'Dọn dẹp nhà cửa'], bad: ['Khai trương lớn', 'Cho vay'] },
  { name: 'Mãn', quality: 'Tốt', desc: 'Viên mãn, phù hợp cầu tài, khai trương, cưới hỏi.', good: ['Khai trương', 'Cầu tài', 'Giao dịch', 'Nhập kho'], bad: ['Kiện tụng', 'Nhận chức'] },
  { name: 'Bình', quality: 'Bình thường', desc: 'Mọi việc bình ổn, tu sửa nhẹ nhàng thuận lợi.', good: ['Tu sửa', 'Trang trí', 'Gặp gỡ đối tác'], bad: ['Kiện cáo', 'Khởi công lớn'] },
  { name: 'Định', quality: 'Tốt', desc: 'Ổn định, tốt cho ký kết, an sàng, giao thương.', good: ['Ký hợp đồng', 'Cưới hỏi', 'An vị'], bad: ['Kiện tụng', 'Xuất hành xa'] },
  { name: 'Chấp', quality: 'Bình thường', desc: 'Nên giữ nguyên trạng, khởi tạo việc nhỏ.', good: ['Tu tạo', 'Trồng trọt', 'Tế tự'], bad: ['Chuyển nhà', 'Khai trương'] },
  { name: 'Phá', quality: 'Xấu', desc: 'Ngày xung phá, nên thận trọng trong mọi việc lớn.', good: ['Phá dỡ công trình cũ', 'Chữa bệnh'], bad: ['Cưới hỏi', 'Khai trương', 'Ký kết'] },
  { name: 'Nguy', quality: 'Xấu', desc: 'Dễ gặp trở ngại, không nên mạo hiểm hoặc đi xa.', good: ['Cầu an', 'Tế tự tại gia'], bad: ['Leo cao', 'Đi sông biển', 'Động thổ'] },
  { name: 'Thành', quality: 'Tốt', desc: 'Đại cát: thành tựu tốt đẹp cho khai trương, nhập học, cưới hỏi.', good: ['Khai trương', 'Cưới hỏi', 'Nhập trạch', 'Xuất hành'], bad: ['Kiện tụng'] },
  { name: 'Thu', quality: 'Tốt', desc: 'Thu hoạch, thu hồi công nợ, giao dịch thuận lợi.', good: ['Thu nợ', 'Nhập kho', 'Mua bán'], bad: ['Mai táng', 'Xuất hành xa'] },
  { name: 'Khai', quality: 'Tốt', desc: 'Mở mang khởi đầu mới: khai trương, động thổ, cầu phúc.', good: ['Khai trương', 'Động thổ', 'Nhập học', 'Cầu phúc'], bad: ['An táng'] },
  { name: 'Bế', quality: 'Xấu', desc: 'Bế tắc, chỉ hợp sửa sang nhỏ, đắp đê, lấp hố.', good: ['Đắp đê', 'Sửa tường', 'Nghỉ ngơi'], bad: ['Khai trương', 'Cưới hỏi', 'Xuất hành'] },
];

const SAO_28: { name: string; quality: 'Tốt' | 'Xấu' }[] = [
  { name: 'Giác (Mộc Giao)', quality: 'Tốt' },
  { name: 'Cang (Kim Long)', quality: 'Xấu' },
  { name: 'Đê (Thổ Lạc)', quality: 'Xấu' },
  { name: 'Phòng (Nhật Thố)', quality: 'Tốt' },
  { name: 'Tâm (Nguyệt Hồ)', quality: 'Xấu' },
  { name: 'Vĩ (Hỏa Hổ)', quality: 'Tốt' },
  { name: 'Cơ (Thủy Báo)', quality: 'Tốt' },
  { name: 'Đẩu (Mộc Giải)', quality: 'Tốt' },
  { name: 'Ngưu (Kim Ngưu)', quality: 'Xấu' },
  { name: 'Nữ (Thổ Bức)', quality: 'Xấu' },
  { name: 'Hư (Nhật Thử)', quality: 'Xấu' },
  { name: 'Nguy (Nguyệt Yến)', quality: 'Xấu' },
  { name: 'Thất (Hỏa Trư)', quality: 'Tốt' },
  { name: 'Bích (Thủy Dư)', quality: 'Tốt' },
  { name: 'Khuê (Mộc Lang)', quality: 'Xấu' },
  { name: 'Lâu (Kim Cẩu)', quality: 'Tốt' },
  { name: 'Vị (Thổ Trĩ)', quality: 'Tốt' },
  { name: 'Mão (Nhật Kê)', quality: 'Xấu' },
  { name: 'Tất (Nguyệt Ô)', quality: 'Tốt' },
  { name: 'Chủy (Hỏa Hầu)', quality: 'Xấu' },
  { name: 'Sâm (Thủy Viên)', quality: 'Tốt' },
  { name: 'Tỉnh (Mộc Hãn)', quality: 'Tốt' },
  { name: 'Quỷ (Kim Dương)', quality: 'Xấu' },
  { name: 'Liễu (Thổ Chương)', quality: 'Xấu' },
  { name: 'Tinh (Nhật Mã)', quality: 'Xấu' },
  { name: 'Trương (Nguyệt Lộc)', quality: 'Tốt' },
  { name: 'Dực (Hỏa Xà)', quality: 'Xấu' },
  { name: 'Chẩn (Thủy Dẫn)', quality: 'Tốt' },
];

// Hướng Hỷ Thần & Tài Thần theo Thiên Can ngày (0=Giáp..9=Quý)
const HY_THAN_BY_CAN = [
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam',
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam',
];
const TAI_THAN_BY_CAN = [
  'Đông Nam', 'Đông Nam', 'Chính Đông', 'Chính Đông', 'Chính Bắc',
  'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc',
];

const PROVERBS = [
  { text: 'Mùng một sớm mai, mùng hai đầu tháng.', source: 'Tục ngữ Việt Nam' },
  { text: 'Có thờ có thiêng, có kiêng có lành.', source: 'Tục ngữ Việt Nam' },
  { text: 'Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.', source: 'Ca dao Việt Nam' },
  { text: 'Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.', source: 'Ca dao Việt Nam' },
  { text: 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.', source: 'Ca dao Việt Nam' },
  { text: 'Đêm tháng năm chưa nằm đã sáng, ngày tháng mười chưa cười đã tối.', source: 'Tục ngữ Việt Nam' },
  { text: 'Tháng Giêng là tháng ăn chơi, tháng Hai trồng đậu, tháng Ba trồng cà.', source: 'Ca dao Việt Nam' },
  { text: 'Trăng rằm soi sáng sân đình, lòng thành giữ trọn chữ tình trước sau.', source: 'Ca dao dân gian' },
  { text: 'Thuận vợ thuận chồng tát biển Đông cũng cạn.', source: 'Tục ngữ Việt Nam' },
  { text: 'Tốt gỗ hơn tốt nước sơn, xấu người đẹp nết còn hơn đẹp người.', source: 'Tục ngữ Việt Nam' },
  { text: 'Lá lành đùm lá rách, một miếng khi đói bằng một gói khi no.', source: 'Tục ngữ Việt Nam' },
  { text: 'Nhất tự vi sư, bán tự vi sư.', source: 'Tục ngữ Việt Nam' },
  { text: 'Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.', source: 'Kinh nghiệm dân gian' },
  { text: 'Kiến tha lâu cũng đầy tổ.', source: 'Tục ngữ Việt Nam' },
  { text: 'Gần mực thì đen, gần đèn thì rạng.', source: 'Tục ngữ Việt Nam' },
];

export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

export function jdToDate(jd: number): [number, number, number] {
  let a: number, b: number, c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return [day, month, year];
}

function newMoon(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat: number;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  return Jd1 + C1 - deltat;
}

export function getNewMoonDay(k: number, timeZone = 7): number {
  return Math.floor(newMoon(k) + 0.5 + timeZone / 24);
}

export function sunLongitudeDegrees(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L - 360 * Math.floor(L / 360);
  return L;
}

function getSunLongitude(dayNumber: number, timeZone = 7): number {
  return Math.floor(sunLongitudeDegrees(dayNumber - 0.5 - timeZone / 24) / 30);
}

function getLunarMonth11(yy: number, timeZone = 7): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone = 7): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolar2Lunar(dd: number, mm: number, yy: number, timeZone = 7): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  let nextMonthStart: number;
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
    nextMonthStart = getNewMoonDay(k + 1, timeZone);
  } else {
    nextMonthStart = getNewMoonDay(k + 2, timeZone);
  }
  const monthLength = nextMonthStart - monthStart;

  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap,
    jd: dayNumber,
    monthLength,
  };
}

export function convertLunar2Solar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  timeZone = 7
): [number, number, number] | null {
  let a11: number, b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (lunarLeap && lunarMonth !== leapMonth) {
      return null;
    } else if (lunarLeap || off >= leapOff) {
      off += 1;
    }
  }
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  const monthStart = getNewMoonDay(k + off, timeZone);
  return jdToDate(monthStart + lunarDay - 1);
}

export function getCanChiYear(lunarYear: number): string {
  return `${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
}

export function getCanChiMonth(lunarMonth: number, lunarYear: number): string {
  const canIdx = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIdx = (lunarMonth + 1) % 12;
  return `${CAN[canIdx]} ${CHI[chiIdx]}`;
}

export function getCanChiDay(jd: number): { label: string; canIdx: number; chiIdx: number } {
  const canIdx = (jd + 9) % 10;
  const chiIdx = (jd + 1) % 12;
  return { label: `${CAN[canIdx]} ${CHI[chiIdx]}`, canIdx, chiIdx };
}

export function getCanChiHour(jd: number, hour: number): string {
  const dayCanIdx = (jd + 9) % 10;
  const tyCanIdx = (dayCanIdx * 2) % 10;
  const hourChiIdx = Math.floor(((hour + 1) % 24) / 2);
  const hourCanIdx = (tyCanIdx + hourChiIdx) % 10;
  return `${CAN[hourCanIdx]} ${CHI[hourChiIdx]}`;
}

export function getLunarMonthLabel(month: number, leap: boolean): string {
  const base = LUNAR_MONTH_NAMES[month] || `${month}`;
  return leap ? `Tháng ${base} (Nhuận)` : `Tháng ${base}`;
}

export function getSpecialEvents(
  solarDay: number,
  solarMonth: number,
  lunarDay: number,
  lunarMonth: number,
  lunarLeap: boolean
): { title: string; type: 'lunar' | 'solar' | 'ram-mung1' }[] {
  const events: { title: string; type: 'lunar' | 'solar' | 'ram-mung1' }[] = [];

  if (!lunarLeap) {
    if (lunarMonth === 1 && lunarDay === 1) events.push({ title: 'Mùng 1 Tết Nguyên Đán', type: 'lunar' });
    else if (lunarMonth === 1 && lunarDay === 2) events.push({ title: 'Mùng 2 Tết Nguyên Đán', type: 'lunar' });
    else if (lunarMonth === 1 && lunarDay === 3) events.push({ title: 'Mùng 3 Tết Nguyên Đán', type: 'lunar' });
    else if (lunarMonth === 1 && lunarDay === 15) events.push({ title: 'Tết Nguyên Tiêu (Rằm tháng Giêng)', type: 'lunar' });
    else if (lunarMonth === 3 && lunarDay === 3) events.push({ title: 'Tết Hàn Thực', type: 'lunar' });
    else if (lunarMonth === 3 && lunarDay === 10) events.push({ title: 'Giỗ Tổ Hùng Vương', type: 'lunar' });
    else if (lunarMonth === 4 && lunarDay === 15) events.push({ title: 'Lễ Phật Đản', type: 'lunar' });
    else if (lunarMonth === 5 && lunarDay === 5) events.push({ title: 'Tết Đoan Ngọ', type: 'lunar' });
    else if (lunarMonth === 7 && lunarDay === 15) events.push({ title: 'Lễ Vu Lan (Rằm tháng Bảy)', type: 'lunar' });
    else if (lunarMonth === 8 && lunarDay === 15) events.push({ title: 'Tết Trung Thu (Rằm tháng Tám)', type: 'lunar' });
    else if (lunarMonth === 10 && lunarDay === 15) events.push({ title: 'Tết Hạ Nguyên (Rằm tháng Mười)', type: 'lunar' });
    else if (lunarMonth === 12 && lunarDay === 23) events.push({ title: 'Ông Công Ông Táo chầu trời', type: 'lunar' });
    else if (lunarMonth === 12 && (lunarDay === 29 || lunarDay === 30)) events.push({ title: 'Tất Niên Âm Lịch', type: 'lunar' });
  }

  if (lunarDay === 1 && !(lunarMonth === 1 && !lunarLeap)) {
    events.push({ title: `Mùng 1 ${getLunarMonthLabel(lunarMonth, lunarLeap)}`, type: 'ram-mung1' });
  }
  if (lunarDay === 15 && !events.some((e) => e.title.includes('Rằm') || e.title.includes('Phật Đản'))) {
    events.push({ title: `Ngày Rằm ${getLunarMonthLabel(lunarMonth, lunarLeap)}`, type: 'ram-mung1' });
  }

  // Solar events
  if (solarDay === 1 && solarMonth === 1) events.push({ title: 'Tết Dương Lịch', type: 'solar' });
  if (solarDay === 14 && solarMonth === 2) events.push({ title: 'Lễ Tình Nhân (Valentine)', type: 'solar' });
  if (solarDay === 8 && solarMonth === 3) events.push({ title: 'Quốc tế Phụ nữ', type: 'solar' });
  if (solarDay === 30 && solarMonth === 4) events.push({ title: 'Ngày Giải phóng miền Nam', type: 'solar' });
  if (solarDay === 1 && solarMonth === 5) events.push({ title: 'Quốc tế Lao động', type: 'solar' });
  if (solarDay === 1 && solarMonth === 6) events.push({ title: 'Quốc tế Thiếu nhi', type: 'solar' });
  if (solarDay === 2 && solarMonth === 9) events.push({ title: 'Quốc khánh Việt Nam', type: 'solar' });
  if (solarDay === 20 && solarMonth === 10) events.push({ title: 'Ngày Phụ nữ Việt Nam', type: 'solar' });
  if (solarDay === 20 && solarMonth === 11) events.push({ title: 'Ngày Nhà giáo Việt Nam', type: 'solar' });
  if (solarDay === 24 && solarMonth === 12) events.push({ title: 'Đêm Giáng Sinh', type: 'solar' });
  if (solarDay === 25 && solarMonth === 12) events.push({ title: 'Lễ Giáng Sinh', type: 'solar' });

  return events;
}

export function getLunarDetails(date: Date): LunarDetails {
  const solarDay = date.getDate();
  const solarMonth = date.getMonth() + 1;
  const solarYear = date.getFullYear();
  const dayOfWeekIndex = date.getDay();
  const dayOfWeekName = DAY_OF_WEEK[dayOfWeekIndex];

  const lunar = convertSolar2Lunar(solarDay, solarMonth, solarYear, 7);
  const jd = lunar.jd;

  const canChiYear = getCanChiYear(lunar.year);
  const zodiacAnimal = CON_GIAP[(lunar.year + 8) % 12];
  const canChiMonth = getCanChiMonth(lunar.month, lunar.year);
  const { label: canChiDay, canIdx: dayCanIdx, chiIdx: dayChiIdx } = getCanChiDay(jd);
  const canChiHour = getCanChiHour(jd, date.getHours());

  // Sexagenary cycle index 0..59 for day
  let sexagenaryIdx = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === dayCanIdx && i % 12 === dayChiIdx) {
      sexagenaryIdx = i;
      break;
    }
  }
  const napAm = NAP_AM_60[sexagenaryIdx];

  // Tiết khí
  const sunLon = sunLongitudeDegrees(jd - 0.5 - 7 / 24);
  const tietKhiIdx = Math.floor(sunLon / 15) % 24;
  const nextTietKhiIdx = (tietKhiIdx + 1) % 24;
  const nextBoundaryLon = (tietKhiIdx + 1) * 15;
  const degRemaining = (nextBoundaryLon - sunLon + 360) % 360;
  const daysToNextTietKhi = Math.max(1, Math.round(degRemaining / 0.9856));

  // Hoàng đạo / Hắc đạo of Day
  const thanhLongChi = THANH_LONG_START_CHI[lunar.month] ?? 0;
  const ngocHapIdx = (dayChiIdx - thanhLongChi + 12) % 12;
  const dayStar = NGOC_HAP_12[ngocHapIdx];

  // 12 Trực
  const monthChiIdx = (lunar.month + 1) % 12;
  const trucIdx = (dayChiIdx - monthChiIdx + 12) % 12;
  const trucInfo = TRUC_12[trucIdx];

  // 28 Sao (Reference: JD 2451545 = 2000-01-01 was Trương/Dực; standard offset alignment)
  const saoIdx = (jd + 11) % 28;
  const sao28 = SAO_28[saoIdx];

  // 12 Giờ Hoàng Đạo
  const hdHours = HOANG_DAO_HOURS_BY_CHI[dayChiIdx];
  const gioHoangDao: GioHoangDaoItem[] = CHI.map((chi, idx) => {
    const starIdx = (idx - thanhLongChi + 12) % 12;
    return {
      chi,
      timeRange: GIO_RANGES[idx],
      isHoangDao: hdHours.includes(idx),
      starName: NGOC_HAP_12[starIdx].name,
    };
  });

  // Hướng xuất hành
  const huongXuatHanh = {
    hyThan: HY_THAN_BY_CAN[dayCanIdx],
    taiThan: TAI_THAN_BY_CAN[dayCanIdx],
  };

  // Tuổi xung (Lục xung + 2 tuổi hình)
  const xungChi1 = CHI[(dayChiIdx + 6) % 12];
  const xungChi2 = CHI[(dayChiIdx + 3) % 12];
  const xungChi3 = CHI[(dayChiIdx + 9) % 12];
  const tuoiXung = [
    `${CAN[(dayCanIdx + 6) % 10]} ${xungChi1}`,
    `${CAN[(dayCanIdx + 4) % 10]} ${xungChi2}`,
    `${CAN[(dayCanIdx + 8) % 10]} ${xungChi3}`,
  ];

  // Special taboo check
  let isSpecialLunarTaboo: string | null = null;
  if ([5, 14, 23].includes(lunar.day)) {
    isSpecialLunarTaboo = 'Ngày Nguyệt Kỵ (Mùng năm, mười bốn, hăm ba)';
  } else if ([3, 7, 13, 18, 22, 27].includes(lunar.day)) {
    isSpecialLunarTaboo = 'Ngày Tam Nương (Nên tránh việc đại sự)';
  }

  const viecNenLam = [...trucInfo.good];
  if (lunar.day === 1 || lunar.day === 15) {
    viecNenLam.unshift('Thắp hương lễ Phật, gia tiên', 'Làm việc thiện, ăn chay');
  }
  const viecKiengKy = [...trucInfo.bad];
  if (isSpecialLunarTaboo) {
    viecKiengKy.unshift('Khởi sự đại sự, xuất hành xa');
  }

  const specialEvents = getSpecialEvents(solarDay, solarMonth, lunar.day, lunar.month, lunar.leap);
  const proverb = PROVERBS[(jd % PROVERBS.length + PROVERBS.length) % PROVERBS.length];

  return {
    solarDate: date,
    solarDay,
    solarMonth,
    solarYear,
    dayOfWeekIndex,
    dayOfWeekName,
    lunar,
    canChiYear,
    zodiacAnimal,
    canChiMonth,
    canChiDay,
    canChiHour,
    napAm,
    tietKhi: TIET_KHI[tietKhiIdx],
    nextTietKhi: TIET_KHI[nextTietKhiIdx],
    daysToNextTietKhi,
    hoangDaoStatus: dayStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo',
    hoangDaoStar: dayStar.name,
    truc: { name: trucInfo.name, quality: trucInfo.quality, desc: trucInfo.desc },
    sao28,
    gioHoangDao,
    huongXuatHanh,
    tuoiXung,
    viecNenLam: Array.from(new Set(viecNenLam)),
    viecKiengKy: Array.from(new Set(viecKiengKy)),
    specialEvents,
    isRam: lunar.day === 15,
    isMungMot: lunar.day === 1,
    isSpecialLunarTaboo,
    proverb,
  };
}

export function getUpcomingRamMungMot(fromDate: Date, count = 16): UpcomingMoonDay[] {
  const results: UpcomingMoonDay[] = [];
  const startMidnight = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const startJd = jdFromDate(startMidnight.getDate(), startMidnight.getMonth() + 1, startMidnight.getFullYear());

  // Scan day by day up to 400 days ahead (fast & exact)
  for (let offset = 0; offset <= 400 && results.length < count; offset++) {
    const d = new Date(startMidnight.getFullYear(), startMidnight.getMonth(), startMidnight.getDate() + offset);
    const lunar = convertSolar2Lunar(d.getDate(), d.getMonth() + 1, d.getFullYear(), 7);
    if (lunar.day === 1 || lunar.day === 15) {
      const { label: canChiDay } = getCanChiDay(startJd + offset);
      const events = getSpecialEvents(d.getDate(), d.getMonth() + 1, lunar.day, lunar.month, lunar.leap);
      const festival = events.find((e) => e.type === 'lunar')?.title;
      results.push({
        id: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}-${lunar.day}`,
        kind: lunar.day === 1 ? 'Mùng Một' : 'Ngày Rằm',
        lunarDay: lunar.day as 1 | 15,
        lunarMonth: lunar.month,
        lunarYear: lunar.year,
        isLeapMonth: lunar.leap,
        solarDate: d,
        daysUntil: offset,
        canChiDay,
        festivalName: festival,
      });
    }
  }
  return results;
}

export function generateRamMungMotICS(items: UpcomingMoonDay[], remindDayBefore: boolean, reminderHour = 7): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatICSDate = (d: Date, hour: number) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hour)}0000`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lich Viet Van Nien//Reminders//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Nhắc Nhở Rằm & Mùng Một - Lịch Việt',
  ];

  for (const item of items) {
    const start = formatICSDate(item.solarDate, reminderHour);
    const end = formatICSDate(item.solarDate, Math.min(23, reminderHour + 1));
    const title = item.festivalName
      ? `${item.kind} (${item.festivalName})`
      : `${item.kind} ${getLunarMonthLabel(item.lunarMonth, item.isLeapMonth)}`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${item.id}@lichviet.vannien`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:Âm lịch: ${item.lunarDay}/${item.lunarMonth}${item.isLeapMonth ? ' Nhuận' : ''} năm ${getCanChiYear(item.lunarYear)}. Ngày ${item.canChiDay}.`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${title}`,
      'END:VALARM'
    );

    if (remindDayBefore) {
      lines.push(
        'BEGIN:VALARM',
        'TRIGGER:-P1D',
        'ACTION:DISPLAY',
        `DESCRIPTION:Ngày mai là ${title}`,
        'END:VALARM'
      );
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
