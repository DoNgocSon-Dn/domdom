# Hầm Đom Đóm — Mốc 1 (giao cho Codex)

Bạn là lập trình viên gameplay cho "Hầm Đom Đóm". Làm Mốc 1: một bản chơi thử 2D chạy trên trình duyệt máy tính, dùng HTML Canvas + JavaScript thuần, không thư viện, không bước build. Mở index.html là chơi được. Làm ngay trong thư mục này.

## PHẠM VI (chỉ làm đúng những thứ này)
- Một phòng 960x640 có tường bao và 2 cột đá ở giữa (va chạm hình chữ nhật).
- Một nhân vật: di chuyển bằng WASD/phím mũi tên, tốc độ 170px/s, 3 tim, bất tử 1 giây sau khi bị trúng.
- Một loại quái đuổi theo người chơi: máu 3, tốc độ 60px/s. Hiện vòng tròn báo trước 1 giây rồi mới xuất hiện.
  Đợt 1: 3 con xếp hàng dọc bên phải. Đợt 2: 3 bên trái + 3 bên phải. Đợt 3: 8 con từ bốn góc. Hết đợt 3 = thắng.
- Đàn đom đóm, gồm ba trạng thái:
  a) Cạnh nhân vật: bay vòng quanh nhân vật, bán kính 28px.
  b) Đang phóng/chờ: giữ chuột trái hoặc Space để phóng 1 con mỗi 0,12s về phía quái gần nhất (nếu không có quái thì phóng theo hướng di chuyển cuối cùng), tốc độ 520px/s. Bay đủ 260px thì dừng lại lơ lửng.
  c) Đang bay về: thả nút thì TẤT CẢ đóm đã phóng bay thẳng về vị trí hiện tại của nhân vật, tốc độ 750px/s. Về tới nơi thì quay lại trạng thái (a).
- Sát thương 1 mỗi lần chạm, tính cả chiều đi và chiều về. Mỗi con đóm chỉ trúng một con quái 1 lần trong mỗi chiều bay.
- Ánh sáng: quầng sáng quanh nhân vật bán kính 220px, mỗi con đóm đã phóng làm nhỏ đi 15px, tối thiểu 130px. Phần ngoài quầng sáng tối khoảng 55%, vẫn phải thấy tường, quái và vòng báo.
- Phản hồi trúng đòn: mỗi lần trúng trong cùng một lượt gọi đàn phát một tiếng bíp cao dần (WebAudio, tự tạo âm). Từ 2 quái trở lên: hiện chữ "x2!", "x3!"..., rung màn hình nhẹ, dừng hình 40ms.
- Câu hướng dẫn luôn hiện trên màn hình: "Giữ chuột trái/Space để phóng đóm, thả ra để gọi cả đàn bay về chỗ bạn đứng."
- Màn thua/thắng có nút Chơi lại, bấm R cũng chơi lại.
- Hình ảnh chỉ dùng hình khối đơn giản.

## CẤU HÌNH
Gom toàn bộ số chỉnh được (số đóm, tốc độ phóng, nhịp phóng, tầm bay, tốc độ bay về, sát thương, máu quái, tốc độ quái, bán kính sáng) vào MỘT object CONFIG ở đầu file.

## TRƯỜNG HỢP BẮT BUỘC PHẢI ĐÚNG
- Thả nút khi mới phóng được 1 con: con đó vẫn bay về bình thường.
- Thả nút khi đóm còn đang bay đi (chưa tới tầm): chúng đổi hướng bay về ngay.
- Chuyển cửa sổ/tab hoặc mất focus (blur, visibilitychange) trong lúc đang giữ nút thì xử lý như thả nút. Không được kẹt trạng thái giữ.
- Thả chuột ở ngoài canvas cũng tính là thả nút.

## TIÊU CHÍ NGHIỆM THU (tự chơi để kiểm tra từng mục)
1. Người mới chỉ đọc câu hướng dẫn là biết cách phóng và gọi đóm về.
2. Có thể phóng đóm sang một bên, chạy sang bên kia, rồi gọi đàn về quét trúng ít nhất 2 con quái (đợt 1 phải làm được dễ dàng).
3. Nhìn hoặc nghe là nhận ra một cú quét vừa trúng nhiều mục tiêu.
4. Bốn trường hợp bắt buộc ở trên đều hoạt động.

## BÀN GIAO
- index.html (có thể kèm game.js) trong thư mục này. Mở trực tiếp bằng trình duyệt là chơi được.
- Viết báo cáo ngắn vào file BAO_CAO.md gồm: cách mở game; các mục nghiệm thu đã tự kiểm tra (đạt/chưa đạt, kèm lý do); giá trị CONFIG cuối cùng nếu bạn đã chỉnh; các lỗi còn biết.
- KHÔNG làm thêm: nhiều phòng, trùm, nâng cấp, vật phẩm, bản đồ ngẫu nhiên.
