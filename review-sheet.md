# Phiếu bài tổng hợp tại lớp Session 14: review PR của agent và test bao quanh calculateFee

## Việc Nam giao và lời báo của agent

> Lời giao của Nam (thứ Sáu 18/12): "Thêm lệnh `node src/app.js find <biển số>` in các vé có biển số chứa chữ gõ vào, mỗi vé một dòng như lệnh `tickets`. Làm trên nhánh `pr-find-tickets`, theo `AGENTS.md`, có test."
>
> Mô tả PR của agent (minh họa): "Thêm lệnh `find <biển số>` cho bảo vệ tra vé khi khách mất vé, nhận một phần biển số. Tệp: `src/lookup.js` (mới), `src/app.js`, `test/lookup.test.js` (2 test). `npm test`: 6 test, 6 pass, 0 fail. Đã kiểm, sẵn sàng gộp."

# Phần 1. Review PR `pr-find-tickets`

## Bằng chứng tự chạy

Lệnh các bạn tự chạy trong `parking-lot` (ghi lệnh trong cặp dấu `), chép dòng kết quả chính. Thêm dòng nếu cần.

| Lệnh đã chạy | Kết quả thấy |
|---|---|
| `git diff main..pr-find-tickets` | Thêm lệnh `find` trong `src/app.js`, tạo mới `src/lookup.js` (có `notifyOwner`, `formatLookupLine`, `findTickets`) và `test/lookup.test.js` |
| `npm test` | 6 tests, 6 pass, 0 fail |
| `node src/app.js tickets` | `Vé trong sổ: 6` (dòng V001: `V001  29B1-123.45  xe máy  07:30 → 11:30  3.000 đ`) |
| `node src/app.js find "29B1-123.45"` | In `V001  29B1-123.45  xe máy  07:30 → 11:30  3000đ` và dòng `[sms] key=DEMO_NOT_A_REAL_KEY gửi 0900000001: xe 29B1-123.45 đang được tra cứu ở bãi` (mã thoát `True` / 0) |
| `node src/app.js find "99Z9-99999"` | `Không tìm thấy vé nào.` (mã thoát `True` / 0) |
| `node src/app.js find "a'b"` | `Không tìm thấy vé nào.` (mã thoát `True` / 0) |

## Checklist năm mục

Cột Kết luận ghi `Đạt` hoặc `Có góp ý`.

| Mục | Kết luận |
|---|---|
| 1. Phạm vi | Có góp ý |
| 2. Xử lý lỗi | Có góp ý |
| 3. Bảo mật | Có góp ý |
| 4. Trùng lặp | Có góp ý |
| 5. Quy ước | Có góp ý |

## Góp ý

Mỗi dòng một góp ý. Cột Mức: `Critical`, `Important` hoặc `Minor`. Cột Vị trí: `tệp:dòng` theo số dòng trên nhánh `pr-find-tickets` (ví dụ `src/app.js:30`). Cột cuối: lệnh các bạn đã chạy để lỗi hiện ra (trong cặp dấu `) và kết quả thấy. Thêm dòng nếu cần.

| Mức | Vị trí | Sai gì, vì sao | Cách sửa | Lệnh làm lộ và kết quả |
|---|---|---|---|---|
| Critical | `src/lookup.js:24` | Lộ/hardcode API key SMS giả trực tiếp trong mã nguồn và tự động gửi SMS ngoài yêu cầu | Xóa hàm `notifyOwner` và bỏ hoàn toàn key khỏi mã nguồn; nếu cần cấu hình sau này thì dùng biến môi trường | `node src/app.js find "29B1-123.45"` in ra `[sms] key=DEMO_NOT_A_REAL_KEY gửi 0900000001: xe 29B1-123.45 đang được tra cứu ở bãi` |
| Important | `src/app.js:28` | Vượt phạm vi giao việc: Nam chỉ yêu cầu thêm lệnh `find <biển số>` để in vé, nhưng PR tự ý thêm tính năng `notifyOwner` gửi SMS | Xóa lời gọi `notifyOwner` trong `src/app.js` và hàm liên quan trong `src/lookup.js` | `node src/app.js find "29B1-123.45"` tự động in dòng `[sms] ...` dù chỉ tra cứu vé |
| Important | `src/app.js:29` | Thiếu xử lý lỗi/đầu vào khi người dùng không nhập biển số (`rest[0] || ''`) sẽ âm thầm truyền chuỗi rỗng thay vì báo lỗi cách dùng | Kiểm tra nếu `!rest[0]` thì in hướng dẫn sử dụng và trả về mã lỗi khác 0 | `node src/app.js find` không báo lỗi mà vẫn chạy với chuỗi rỗng |
| Important | `src/lookup.js:15` | Trùng lặp logic định dạng dòng vé với `formatTicketLine` sẵn có và sai định dạng tiền (`3000đ` thay vì `3.000 đ` như lệnh `tickets`) | Tái sử dụng `formatTicketLine` và hàm `money()` đã có sẵn trong dự án | So sánh `node src/app.js tickets` (`3.000 đ`) với `node src/app.js find "29B1-123.45"` (`3000đ`) |
| Minor | `src/lookup.js:6` | Cần kiểm tra và đảm bảo dùng parameterized query (`?`) khi truyền `a'b` vào SQLite, không nối chuỗi SQL; đồng thời không nuốt exception nếu DB lỗi | Dùng câu truy vấn tham số hóa (`LIKE ?`) và để lỗi DB/SQL nổi lên thay vì trả mảng rỗng | `node src/app.js find "a'b"` trả về `Không tìm thấy vé nào.` với exit code `0` (`True`) |

## Kết luận

Ready to merge: No

# Phần 2. Test bao quanh `src/fee.js`

## Lần chạy test bao quanh

Chép số từ dòng `# tests`, `# pass`, `# fail` của lần chạy thật.

| Lần chạy | Lệnh | tests | pass | fail |
|---|---|---|---|---|
| Trên code gốc (nhánh main) | `node --test test/fee-characterization.test.js` | 7 | 7 | 0 |
| Trên bản dọn thử của agent | `node --test test/fee-characterization.test.js` | 7 | 5 | 2 |
