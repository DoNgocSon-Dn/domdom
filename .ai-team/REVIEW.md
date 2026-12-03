# Review bộ nhân vật

Mẫu người dùng chọn trùng sheet Phù Thủy Sương hiện có. Đã giữ nguyên PNG này từng byte. AGY thiết kế bảng màu, dáng, phụ kiện và động tác theo từng nhân vật trong staging/roster-v5/designs.txt. ImageGen tạo 9 sheet anh hùng và một sheet robot dựa trên hình tham chiếu và thiết kế AGY. Các master còn nguyên trong staging/roster-v5. Codex kiểm tra tư thế, chọn hàng cho các master có 12 hàng, căn chân và đóng gói ở 48×64 pixel mỗi ô.

Ảnh đội hình và ảnh game là staging/roster-v5/doi-hinh.png và staging/roster-v5/in-game.png. Đã xác nhận 484 ô có dữ liệu và có nền trong suốt, Edge tải đúng atlas của 10 người, đổi bốn hướng đi, phát hàng chiêu Q và chuyển sang robot khi Kỹ Sư vào hầm. Trình vẽ Canvas dự phòng tải và vẽ đủ 10 người. Kiểm tra mô phỏng nằm trong staging/roster-v5/gameplay-test.txt.

## Sảnh hội đom đóm
Gemini thiết kế họa tiết sảnh qua AGY CLI. Bản glyph kính màu và cờ lấy từ staging/hall-gemini/gemini-art.txt, thảm và gạch từ art2.txt. Gạch sử dụng bản hạ tương phản khi ghép. Vòm gỗ phía bắc treo đèn mười ô. Các con dấu trên thảm dùng sprite đom đóm của đủ mười anh hùng. Đã vào sảnh bằng Edge, kiểm tra tương tác ngai và chụp hai góc trong staging/hall-gemini.
