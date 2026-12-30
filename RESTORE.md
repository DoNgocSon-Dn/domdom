# Khôi phục Hầm Đom Đóm

1. Cài Git và Python 3. Mở PowerShell trong thư mục muốn đặt game.
2. Chạy `git clone https://github.com/DoNgocSon-Dn/domdom.git`. Nếu dùng bản sao ngoại tuyến, chạy `git clone D:\Download\dowload\domdom-main.bundle domdom` rồi `git -C domdom remote set-url origin https://github.com/DoNgocSon-Dn/domdom.git`.
3. Chạy `cd domdom` rồi `python -m http.server 8001 --bind 127.0.0.1`.
4. Mở http://127.0.0.1:8001/ trên trình duyệt có WebGL. Game không cần bundler.
5. Để khôi phục tiến độ, vào **Cài đặt → Dữ liệu → Nhập bản lưu** ở menu chính và chọn `ham-dom-dom.json`. Trước khi cài lại máy, chọn **Xuất bản lưu** trong đúng trình duyệt và địa chỉ đã chơi. Cất JSON trên ổ ngoài hoặc đám mây riêng. Git không lưu dữ liệu trình duyệt hay trận đang chơi.

## Tài nguyên để phát triển tiếp

- `assets/`, `js/` và các tệp HTML, CSS ở gốc chạy trực tiếp. Tài liệu nằm trong `docs/`. Dùng Node.js để chạy các bài kiểm tra trong `tests/`.
- `source-art/outputs/Blender-Dom-Dom/` chứa nhân vật, trang phục, hiệu ứng, lâu đài và đạo cụ. Các cảnh ba miền và kho báu nằm trong `source-art/outputs/`. Mở bản sao của tệp .blend bằng Blender 5.3. Tệp .blend1 là bản lưu dự phòng.
- `source-art/outputs/Avatar-AGY/` chứa ảnh gốc. Các thư mục còn lại giữ dữ liệu hoạt ảnh và script dựng cảnh. `tools/` chứa các công cụ của game.
- `source-art/work/` giữ script làm việc và dữ liệu bảo vật. Một số script dùng đường dẫn tuyệt đối trên máy cũ, giả định cấu trúc `work/domdom` cạnh `outputs` hoặc cần cảnh Blender đang mở. Kiểm tra đường dẫn trước khi chạy. Các video xem thử và ảnh chụp kiểm tra không cần để chạy game.
