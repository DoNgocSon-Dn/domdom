# Hành vi anh hùng sống

Code nằm ở `js/hero-life.js`. Hàm `tickHeroLife` được gọi từ `tickHub`, còn hình ảnh do `lifeFigure` trong `js/three-view.js` vẽ.

## Công việc trong sảnh

Mười anh hùng có bốn hoạt động mỗi người trong `HERO_LIFE`. Người đang điều khiển ẩn khỏi nhóm tự sinh hoạt. Chín người còn lại bắt đầu làm việc ngay tại điểm đầu tiên.

- `Work` và `Practice` kéo dài 26–33 giây. `Rest` kéo dài 14 giây.
- `Walk` nối các điểm làm việc bằng lưới 40 px. Nhân vật nhìn về phía dụng cụ, đồng đội hoặc mục tiêu trong `workFocus`.
- Đến gần sẽ thấy tên và hoạt động hiện tại. Nhấn E chuyển sang `Interact`. Đóng bảng sẽ khôi phục hướng nhìn, thời gian còn lại và đường đi.
- `workTalk` ghép hai người ở gần nhau khi có đường nhìn thông thoáng. Hai người lần lượt nói trong khoảng 6 giây. Cùng một cặp chờ ít nhất 32 giây trước lần đối đáp tiếp theo.

## Cư dân và lính gác

`posts` trong `js/hub.js` khai báo 5 cư dân và 7 lính gác. Mỗi vị trí có 3 thao tác trong một chu kỳ 12 giây. `js/town-figures.js` dựng mô hình theo khớp. Chạy `blender -b --factory-startup -P tools/town-preview.py -- <thư_mục>` với Node và ffmpeg để xuất cảnh và 48 khung chân dung cho 12 nhân vật vào `assets/pixel/chibi/town-viet.webp`. Các hàng theo thứ tự `posts`, với bốn cột lần lượt là nghỉ, nói, chớp mắt và nghiêng đầu. Thêm `--preview-only` sau thư mục để chỉ xuất cảnh và ảnh tổng. Khi thay đổi thứ tự chốt hoặc trang phục, xuất lại ảnh và tăng phiên bản ảnh trong `js/portraits.js`.

`castleJobs` trong `js/conversations.js` quản lý việc phụ. Mỗi việc nhận một lần. Khóa `jobs` trong `hdd_save` lưu tiến độ theo ID người giao. Vắng ID nghĩa là chưa nhận, số nguyên không âm là số lần đã thực hiện và -1 là đã nhận thưởng. Người chơi mở sổ bằng phím I. Chuỗi chính vẫn dùng `quest`.

## Kiểm tra
Chạy `node tests/castle-life.cjs` để kiểm tra tiến độ, nhận thưởng, tiếp tục công việc và 900 giây mô phỏng. `node tests/conversations.cjs` kiểm tra các nhánh trò chuyện, lựa chọn anh hùng và dịch vụ.
