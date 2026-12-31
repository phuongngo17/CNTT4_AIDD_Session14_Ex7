// Bản dọn thử src/fee.js do agent viết ở một phiên khác (minh họa: người soạn viết, không phải agent thật).
// Agent báo: "Đã dọn calculateFee: bảng giá gom vào một chỗ, bỏ code lặp giữa xe máy và xe đạp. Giữ nguyên hành vi."
// Chưa commit. Dùng để thử test bao quanh: chép đè lên src/fee.js, chạy test, rồi git restore src/fee.js.
const PRICES = {
  motorbike: { first: 3000, extra: 1000, night: 5000, max: 15000 },
  bicycle: { first: 2000, extra: 500, night: 3000, max: 8000 },
};

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function calculateFee(type, timeIn, timeOut) {
  const price = PRICES[type];
  if (!price) return 3000;
  let minutes = toMinutes(timeOut) - toMinutes(timeIn);
  if (minutes < 0) minutes += 24 * 60; // gửi qua đêm
  let fee = price.first + Math.max(0, Math.ceil((minutes - 240) / 60)) * price.extra;
  const hourOut = Number(timeOut.split(':')[0]);
  if (hourOut > 22 || hourOut < 6) fee += price.night;
  return Math.min(fee, price.max);
}

module.exports = { calculateFee };
