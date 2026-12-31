const test = require('node:test');
const assert = require('node:assert');
const { calculateFee } = require('../src/fee');

// Test đặc tả hành vi hiện tại của calculateFee, lấy trực tiếp từ kết quả chạy `node src/app.js fee ...`.

test('xe máy 07:30 -> 11:30 (4 giờ đầu)', () => {
  assert.strictEqual(calculateFee('motorbike', '07:30', '11:30'), 3000);
});

test('xe máy 07:30 -> 12:10 (hơn 4 giờ, lẻ phút)', () => {
  assert.strictEqual(calculateFee('motorbike', '07:30', '12:10'), 4000);
});

test('xe máy 18:00 -> 22:00 (lấy xe lúc 22:00, gửi đêm)', () => {
  assert.strictEqual(calculateFee('motorbike', '18:00', '22:00'), 8000);
});

test('xe máy 06:00 -> 23:00 (chạm mức tối đa một lượt)', () => {
  assert.strictEqual(calculateFee('motorbike', '06:00', '23:00'), 15000);
});

test('xe đạp 07:00 -> 13:00 (6 giờ ban ngày)', () => {
  assert.strictEqual(calculateFee('bicycle', '07:00', '13:00'), 3000);
});

test('xe đạp 21:00 -> 23:30 (gửi đêm)', () => {
  assert.strictEqual(calculateFee('bicycle', '21:00', '23:30'), 5000);
});

test('chỗ lạ: xe máy gửi qua đêm 20:00 -> 07:00 hiện tính 3000 (khác bảng giá 15000)', () => {
  assert.strictEqual(calculateFee('motorbike', '20:00', '07:00'), 3000);
});
