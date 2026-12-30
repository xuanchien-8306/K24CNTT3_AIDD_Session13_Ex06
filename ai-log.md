# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Hoàn thành bài tập S13 Bài 06 – Gom đoạn đọc dữ liệu bị chép ba lần trong `ex06/app`: kiểm tra ban đầu `server/index.js`, chạy `npm test` và `node scripts/capture-responses.js before.txt`, refactor ba đoạn đọc dữ liệu request lặp lại thành một hàm dùng chung bảo toàn hành vi (không sửa file test, không thay đổi xử lý dữ liệu trống hay response), chạy lại `npm test`, `node scripts/capture-responses.js after.txt`, so sánh `git diff --no-index before.txt after.txt`, tạo `answers.md`, `ai-log.md`, `evidence/` và commit/push lên GitHub repository `xuanchien-8306/K24CNTT3_AIDD_Session13_Ex06`. | Agent đã: (1) kiểm tra cấu trúc `ex06/app` và xác định 3 đoạn đọc body trong `server/index.js` cùng sự khác biệt khi xử lý body rỗng giữa `POST /api/bookings` và hai API `cancel`/`reschedule`; (2) chạy `npm test` (27/27 pass) và `node scripts/capture-responses.js before.txt` (15 response); (3) tách hàm dùng chung `readJsonBody(request, {allowEmpty = false})` và thay thế cả 3 đoạn lặp trong `server/index.js` mà không sửa file test hay file khác; (4) chạy lại `npm test` (27/27 pass), tạo `after.txt` và chạy `git diff --no-index before.txt after.txt` (exit code 0, SHA-256 trùng khớp 100%); (5) tạo `answers.md`, `ai-log.md`, `evidence/` và commit/push lên GitHub. | Kiểm tra trực tiếp diff trong `server/index.js`, đối chiếu `evidence/01-before-tests.txt` và `evidence/03-after-tests.txt` (đều 27/27 pass), xác nhận `evidence/05-diff-before-after.txt` cho kết quả `git diff --no-index before.txt after.txt` rỗng (exit code 0, cùng mã băm SHA-256), xác nhận không có thay đổi nào ở thư mục `tests/`, và kiểm tra commit/push trên GitHub. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện chỗ lệch hoặc thiếu so với yêu cầu bài tập.
- Phát hiện bằng cách nào: Đối chiếu từng điều kiện bắt buộc của đề bài: chỉ sửa duy nhất `server/index.js` trong phần mã nguồn, không sửa file test hay thêm test mới, giữ nguyên cách xử lý body rỗng khác nhau giữa `POST /api/bookings` (`allowEmpty: false`) với `cancel` và `reschedule` (`allowEmpty: true`), xác nhận `before.txt` và `after.txt` giống hệt nhau từng byte, và kiểm tra `.gitignore` không đẩy `node_modules` hay file nhạy cảm.
- Đã xử lý và kiểm lại ra sao: Chạy đầy đủ quy trình BEFORE → Refactor → AFTER → `git diff --no-index before.txt after.txt` → kiểm tra `git status` và đẩy lên repository `xuanchien-8306/K24CNTT3_AIDD_Session13_Ex06`.
