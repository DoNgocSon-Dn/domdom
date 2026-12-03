# Vòng chỉnh phòng mẫu (giao cho Codex)

Mục tiêu chơi thử: **toàn màn hình, hang trông thật hơn, và lúc cả đàn bay về vẫn đọc rõ người chơi và đòn của quái.** Giữ JS thuần nhiều `<script>`, file:// vẫn chơi được. Số mới đặt trong CONFIG (`C.realism` hoặc nhóm mới). Không đổi cân bằng gameplay.

## 1. Toàn màn hình (người dùng yêu cầu)
- Canvas phủ kín cửa sổ trình duyệt, không còn khung trang, tiêu đề hay viền.
- Độ phân giải logic giữ 960x640. Phóng bằng CSS cho vừa cửa sổ, giữ tỉ lệ, phần thừa để đen. Dùng `image-rendering: pixelated`.
- HUD (tim, số đóm, phòng/đợt) đặt chồng lên góc trên của khung chơi: chữ nhỏ, nền mờ, không che vùng chơi quá 40px. Câu hướng dẫn hiện nhỏ ở góc dưới trong 8 giây đầu rồi mờ dần.
- Phím F (và nút nhỏ ở góc) bật/tắt Fullscreen API thật.
- Chuột: tọa độ con trỏ (nếu có dùng) phải đổi đúng theo tỉ lệ phóng.
- Màn intro, thắng, thua và chơi lại vẫn hoạt động và nằm giữa khung chơi.

## 2. Đọc rõ khi đàn bay về (Gemini thấy trong clip)
1. Ánh sáng cộng dồn của đóm có trần: khi nhiều đóm chồng nhau, tổng độ sáng thêm tối đa khoảng 0,7. Quái và người chơi đứng dưới đàn không bị lóa trắng.
2. Người chơi luôn có viền sáng 1px mờ (alpha ~0,5) cùng vòng sáng tối thiểu kể cả khi 0 đóm bên cạnh, để không chìm vào đá tối.
3. Trùm Bướm Đêm:
   - Luôn có viền cánh mờ alpha ~0,2, không bật/tắt 0–100%.
   - Kẹp vị trí dọc để thân trùm không đè lên thanh máu và tên trùm.
   - Chữ "Choáng" vẽ dưới chân trùm, không chồng lên tên.
   - Lúc báo lao, hắt một quầng cam mềm xuống nền dọc dải báo, alpha ~0,12, dưới lớp tín hiệu. Dải báo giữ rõ như hiện nay.
4. Vòng 6 đóm quanh người chơi lệch pha nhẹ (bán kính và góc dao động sin/cos nhỏ, mỗi con một nhịp), không còn lục giác đều cứng.
5. Đường nét đứt nối người chơi với đàn mờ đi (alpha giảm ~60%) ở đoạn đi qua trụ đá.

## 3. Hang thật hơn (học từ video tham khảo, chỉ học kỹ thuật)
1. **Vệt sáng đọng trên nền ướt:** đóm đang bay về để lại vệt vàng xanh mờ trên rãnh nước và vũng, tắt dần trong khoảng 1,5 giây. Trên đá khô thì gần như không có. Ghi lên một canvas tích lũy giảm dần mỗi khung, không lưu mảng điểm dài.
2. **Giọt nước rơi từ trần:** hạt 1x3px rơi xuống, chạm đất thì bắn vòng gợn nhỏ. Chỉ thấy rõ khi nằm trong vùng sáng của đóm, người chơi hoặc nấm. Khoảng 6–10 hạt cùng lúc.
3. **Mép bóng chấm pixel:** mép bóng đổ của trụ và mép vùng tối dùng dither 2x2 hoặc 4x4 (Bayer) theo lưới pixel 3px, không chuyển màu mượt.
4. **Vũng nước phải thấy được** ngay cả khi không có đóm bay qua: ánh nấm hoặc vòng sáng người chơi gợn nhẹ một đường sáng mảnh trên mặt nước.
5. Nền phòng 1 đang quá tối, gần như không đọc được đá: tăng ánh sáng nền phòng 1 khoảng 10–15% nhưng đóm vẫn là nguồn sáng nổi nhất.
6. Áp nền đá ướt, rêu, phản chiếu, vệt đọng và giọt nước cho **cả 3 phòng** (trước đây chỉ phòng 1). Mỗi phòng một bố cục vũng khác nhau theo hàm băm.

## Kiểm tra
- `node --check` mọi file; `node kiem-tra-m2.cjs` cho cùng kết quả (97 giây, còn 2 tim) hoặc ghi số mới.
- Đo khung hình với 8 đóm bay về ở cả 3 phòng, mục tiêu dưới 16 ms.
- Thử ở cửa sổ 1280x720 và 1920x1080: khung chơi vừa khít, không méo, HUD đọc được.

## Bàn giao
Mục "Chỉnh phòng mẫu" ngắn trong BAO_CAO.md: đã làm gì, CONFIG mới, chưa kiểm được gì.
