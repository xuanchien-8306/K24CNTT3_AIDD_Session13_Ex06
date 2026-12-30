# S13 Bài 06 – Gom đoạn đọc dữ liệu bị chép ba lần

## 1. Tình trạng ban đầu

Trong `server/index.js`, cả ba endpoint nhận request body dạng JSON (đặt lịch, hủy lịch, đổi giờ) đều lặp lại thủ công vòng lặp `for await (const chunk of request) raw += chunk;`, khối `try { JSON.parse(raw) } catch { return send(response, 400, {error: 'Dữ liệu không hợp lệ'}); }` và logic xử lý dữ liệu rỗng / `null`.

## 2. Vị trí ba đoạn code bị lặp (trong `server/index.js` trước khi refactor)

1. **`POST /api/bookings` (đặt lịch)** – dòng 108–115:
   - Đọc `raw`, chạy `body = JSON.parse(raw) || {};` trong `try/catch`, lỗi trả `400 {"error": "Dữ liệu không hợp lệ"}`.
2. **`PATCH` / `POST /api/bookings/:id/cancel` (hủy lịch)** – dòng 199–210:
   - Đọc `raw`, chỉ `JSON.parse(raw)` khi `raw.trim()` không rỗng, lỗi trả `400 {"error": "Dữ liệu không hợp lệ"}`, sau đó lấy `parsed?.scope === 'following'`.
3. **`PATCH /api/bookings/:id/reschedule` (đổi giờ)** – dòng 248–255:
   - Đọc `raw`, chạy `payload = (raw.trim() && JSON.parse(raw)) || {};` trong `try/catch`, lỗi trả `400 {"error": "Dữ liệu không hợp lệ"}`.

## 3. Những điểm khác nhau trong cách đọc dữ liệu

Ba đường xử lý **không hoàn toàn giống nhau** khi nhận body rỗng (`""` hoặc chỉ chứa khoảng trắng):

| Endpoint | Body rỗng `""` | JSON sai cú pháp `{bad` | `null` |
|---|---|---|---|
| `POST /api/bookings` | `JSON.parse('')` ném lỗi → `400 {"error":"Dữ liệu không hợp lệ"}` | `400 {"error":"Dữ liệu không hợp lệ"}` | `JSON.parse('null') \|\| {}` → `{}` → `400 {"error":"Thông tin chưa hợp lệ"}` |
| `PATCH` / `POST /api/bookings/:id/cancel` | Bỏ qua parse, dùng `scope = 'single'` → tiếp tục xử lý (`200`) | `400 {"error":"Dữ liệu không hợp lệ"}` | `parsed?.scope` là `undefined` → `scope = 'single'` (`200`) |
| `PATCH /api/bookings/:id/reschedule` | `raw.trim()` falsy → `payload = {}` → `400 {"error":"Giờ kết thúc phải sau giờ bắt đầu"}` | `400 {"error":"Dữ liệu không hợp lệ"}` | `payload = {}` → `400 {"error":"Giờ kết thúc phải sau giờ bắt đầu"}` |

Vì vậy không được gom cứng một kiểu xử lý rỗng cho cả ba endpoint, mà cần giữ đúng tùy chọn cho phép/không cho phép body rỗng ở từng endpoint.

## 4. Phương án refactor

- Tách toàn bộ logic đọc stream `request` và parse JSON thành một hàm dùng chung `readJsonBody(request, {allowEmpty = false} = {})` trong `server/index.js`.
- Gọi `readJsonBody(request)` (`allowEmpty: false`) tại `POST /api/bookings` để body rỗng vẫn trả `400 {"error":"Dữ liệu không hợp lệ"}`.
- Gọi `readJsonBody(request, {allowEmpty: true})` tại `PATCH`/`POST /api/bookings/:id/cancel` và `PATCH /api/bookings/:id/reschedule` để body rỗng trả về `{ok: true, data: {}}`, giữ nguyên hành vi ban đầu ở cả hai endpoint.
- Không sửa file test, không thay đổi logic nghiệp vụ, status code hay nội dung thông báo.

## 5. Hàm dùng chung đã tạo

```js
const readJsonBody = async (request, {allowEmpty = false} = {}) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (allowEmpty && !raw.trim()) {
    return {ok: true, data: {}};
  }
  try {
    return {ok: true, data: JSON.parse(raw) || {}};
  } catch {
    return {ok: false};
  }
};
```

## 6. Các file đã thay đổi

- Mã nguồn chỉnh sửa duy nhất: `server/index.js`
- Không chỉnh sửa bất kỳ file test nào trong `tests/` hoặc file giao diện trong `src/`.
- Tài liệu và bằng chứng được tạo mới: `before.txt`, `after.txt`, `answers.md`, `ai-log.md`, `evidence/*`.

## 7. Kết quả `npm test` trước và sau

| Thời điểm | Tổng số test | Pass | Fail | Bằng chứng |
|---|---|---|---|---|
| Trước refactor (BEFORE) | 27 | 27 | 0 | `evidence/01-before-tests.txt` |
| Sau refactor (AFTER) | 27 | 27 | 0 | `evidence/03-after-tests.txt` |

## 8. Kết quả so sánh `before.txt` và `after.txt`

- Lệnh kiểm tra: `git diff --no-index before.txt after.txt`
- Exit code: `0` (không có bất kỳ dòng khác biệt nào trên toàn bộ 15 request đã ghi nhận).
- Kiểm tra SHA-256:
  - `before.txt`: `7CB24225CB5F43DAD016C0912FA0C462367968ECBE0A29EB7FC5B0A4FD456D0A`
  - `after.txt`: `7CB24225CB5F43DAD016C0912FA0C462367968ECBE0A29EB7FC5B0A4FD456D0A`
- Bằng chứng chi tiết: `evidence/05-diff-before-after.txt`.

## 9. Kết luận về việc bảo toàn hành vi

Refactor đã gom gọn ba đoạn đọc dữ liệu request lặp lại trong `server/index.js` vào duy nhất hàm `readJsonBody`, không sửa file test, giữ nguyên 27/27 test PASS và giữ kết quả `before.txt` với `after.txt` giống nhau hoàn toàn từng byte. Hành vi của tất cả API được bảo toàn 100%.
