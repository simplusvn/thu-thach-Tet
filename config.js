/* =========================================================
   CẤU HÌNH CHIẾN DỊCH – sửa tại đây
   ========================================================= */
const CONFIG = {
  // true = TẠM ĐÓNG: bấm "Tham gia ngay" chỉ hiện thông báo hết lượt, không cho đăng ký / chơi mới.
  // Người đã trúng quà vẫn xem được hướng dẫn nhận quà. Mở lại: đổi thành false.
  closed: false,
  // Địa chỉ website khi đã có domain, ví dụ 'https://tet.simplus.vn'.
  // Facebook đọc ảnh xem trước từ địa chỉ này, nên phải là domain công khai.
  // Mặc định = thư mục đang chứa trang (chạy đúng cả khi website nằm ở đường dẫn con,
  // ví dụ https://ten.github.io/simplus-tet/).
  siteUrl: new URL('.', location.href).href.replace(/\/$/, ''),
  // (Không bắt buộc) Facebook App ID của Simplus. Có App ID thì cửa sổ chia sẻ
  // Facebook mở gọn hơn và tự điền sẵn hashtag.
  fbAppId: '',
  // Mã đo lường Google Analytics 4 (dạng G-XXXXXXXXXX): GA > Quản trị > Luồng dữ liệu > Web > Mã đo lường.
  // Để trống = không đo. Có mã thì GA đếm session theo link UTM.
  gaId: 'G-FYC1W2YLTW',
  // URL Ứng dụng web Google Apps Script (lưu người tham gia vào Google Sheets, chặn trùng, chia quà theo ngày).
  // Để trống = chế độ demo, chỉ lưu tạm trên trình duyệt. Xem apps-script/HUONG-DAN.md
  apiUrl: 'https://script.google.com/macros/s/AKfycbyDbkbtP4jzqZtpD82zw6gpHpO5fj6h-h4py_aEVSHlrjvmSJhfSE2GpdNdqpr1ACiT/exec',
  // Người chơi gửi ảnh xác nhận về Zalo OA "Simplus Việt Nam" (mã QR: zalo-qr.jpg)
  zaloOaName: 'Simplus Việt Nam',
  zaloOaUrl: 'https://zalo.me/429911230982837035',
  fbTag: '@Simplus_VN',
  igTag: '@simplusvietnam',
  ttTag: '@simplus.vn',
  tiktokUrl: 'https://www.tiktok.com/@simplus.vn',
  fbUrl: 'https://www.facebook.com/simplusvn.official',
  igUrl: 'https://www.instagram.com/simplusvietnam/',
  hashtags: '#SimplusYoungTet #SimplusTetTre',
};

/* 10 sản phẩm. code = tên file ảnh (sanpham-<code>.jpg), sku = mã hiển thị.
   value = giá trị (¥/sp, theo file "Tần suất chia sản phẩm") – dùng để xếp hạng "giá trị thấp hơn liền kề".
   tier = hạng quà: 'cao' (>2.000 bạn bè), 'vua' (501–2.000), 'thap' (0–500). */
const PRODUCTS = [
  { code: 'XCQH018WH00', sku: 'XCQH018WH00',              name: 'Máy hút bụi cầm tay',              tier: 'vua',  value: 56.6 },
  { code: 'DZGH013WH02', sku: 'DZGH013WH02',              name: 'Nồi điện đa năng',                 tier: 'vua',  value: 37.98 },
  { code: 'GTJH022CW00', sku: 'GTJH022CW00-VIP',          name: 'Bàn ủi hơi nước cầm tay',          tier: 'vua',  value: 38.25 },
  { code: 'JFBA012PK00', sku: 'JFBA012PK00',              name: 'Máy uốn duỗi tóc 2 trong 1',       tier: 'thap', value: 23.6 },
  { code: 'KQKX002CW00', sku: 'KQKX002CW00-VIP',          name: 'Nồi chiên không dầu kiêm lò nướng', tier: 'cao',  value: 102.2 },
  { code: 'XCQH002WH00', sku: 'XCQH002WH00',              name: 'Máy hút bụi có dây',               tier: 'vua',  value: 55.33 },
  { code: 'DRSH007',     sku: 'DRSH007WH00/DRSH007GY00',  name: 'Ấm siêu tốc',                      tier: 'vua',  value: 45.94 },
  { code: 'DDJR007CW00', sku: 'DDJR007CW00',              name: 'Máy xay tỏi',                      tier: 'thap', value: 11.6 },
  { code: 'PSQH001WY01', sku: 'PSQH001WY01',              name: 'Bộ bào rau củ quả',                tier: 'thap', value: 11.8 },
  { code: 'DFBA014CW00', sku: 'DFBA014CW00-VIP',          name: 'Nồi cơm điện',                     tier: 'cao',  value: 69.3 },
];

/* Hoạt động Tết ↔ đáp án đúng. Ảnh: hoatdong-<id 2 chữ số>.jpg */
const ACTIVITIES = [
  { id: 1,  name: 'Lau dọn bàn thờ gia tiên',        product: 'XCQH018WH00' },
  { id: 2,  name: 'Rã đông thực phẩm ngày Tết',      product: 'DZGH013WH02' },
  { id: 3,  name: 'Là phẳng áo dài đón Tết',         product: 'GTJH022CW00' },
  { id: 4,  name: 'Làm đẹp đón Tết',                 product: 'JFBA012PK00' },
  { id: 5,  name: 'Chiên bánh chưng giòn rụm',       product: 'KQKX002CW00' },
  { id: 6,  name: 'Tổng vệ sinh nhà cửa đón Tết',    product: 'XCQH002WH00' },
  { id: 7,  name: 'Pha trà mời khách',               product: 'DRSH007' },
  { id: 8,  name: 'Xay nguyên liệu làm nhân chả giò', product: 'DDJR007CW00' },
  { id: 9,  name: 'Làm dưa món đón Tết',             product: 'PSQH001WY01' },
  { id: 10, name: 'Chuẩn bị mâm cơm Tết',            product: 'DFBA014CW00' },
];

/* ---------- CHIA QUÀ THEO NGÀY (file "Tần suất chia sản phẩm") ----------
   Mỗi mảng 28 số = số quà mỗi ngày từ 26/12/2026 đến 22/01/2027 .
   Khi có Google Sheets (apiUrl), server đọc bảng "Phân bổ quà" trong Sheet – sửa số ở đó.
   Bảng dưới chỉ dùng cho chế độ demo. */
const GIFT_PLAN = {
  startDate: '2026-12-26',
  rollover: true,             // quà ngày trước chưa phát hết được cộng dồn sang ngày sau
  tiers: { cao: 2001, vua: 501 }, // số bạn bè tối thiểu: >2.000 = hạng cao; 501–2.000 = hạng vừa; còn lại hạng thấp
  fallback: ['DDJR007CW00', 'PSQH001WY01'], // hết quota ngày / hết 150 quà → nhận 1 trong 2 sản phẩm này
  daily: {
    XCQH018WH00: [1,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0],
    DZGH013WH02: [1,1,0,1,0,0,1,1,0,1,1,0,1,0,1,0,1,0,1,0,1,0,0,1,0,1,0,1],
    GTJH022CW00: [1,0,1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1,0,1,0,1,1,0,1,0,1,0],
    JFBA012PK00: [1,1,0,1,0,1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0,0,0,1,0,0],
    KQKX002CW00: [1,0,1,1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    XCQH002WH00: [1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0],
    DRSH007:     [1,1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0,1,0,0,1],
    DDJR007CW00: [3,4,4,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    PSQH001WY01: [3,4,4,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    DFBA014CW00: [1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  },
};

const productOf = (code) => PRODUCTS.find((p) => p.code === code);
const productLabel = (p) => p.name; // website chỉ hiện tên sản phẩm (không hiện mã SKU)
const pad2 = (n) => String(n).padStart(2, '0');

/* Đường dẫn ảnh/trang chia sẻ (được tạo sẵn bằng tools/generate-share.html) */
const SHARE = {
  slug: (kind, code) => (kind === 'correct' ? code : 'thu-lai-2'),
  poster: (kind, code) => (kind === 'correct' ? `ketqua-${code}.jpg` : 'poster-wrong.jpg'),
  // Ảnh xem trước độ phân giải cao. Mỗi lần đổi ảnh xem trước thì đổi tên (hd → tet → tettre → lny) để Facebook đọc lại thay vì dùng bản cũ đã lưu.
  og: (slug) => `og-lny-${slug}.jpg`,
  page: (slug) => `chiase-lny-${slug}.html`,
  abs: (path) => CONFIG.siteUrl.replace(/\/$/, '') + '/' + path,
};
