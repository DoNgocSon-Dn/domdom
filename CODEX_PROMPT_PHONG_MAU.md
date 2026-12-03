# Phòng mẫu "hầm sau mưa" (giao cho Codex)

Mục tiêu chơi thử: **lúc gọi đàn về trông thật và đẹp, nhưng người chơi vẫn thấy rõ hướng bay, nhân vật và đòn của quái.**

Chỉ áp dụng cho **phòng 1**. Phòng 2–3 giữ nguyên. Gom phần riêng của phòng mẫu vào file mới `js/lighting.js`, nạp trước render.js, có thể bật/tắt bằng `C.realism.enabled`. Giữ Canvas 2D, không module, mở file:// vẫn chơi được. Cơ chế, số liệu gameplay và va chạm giữ nguyên. Số mới đặt trong `C.realism`.

## Kỹ thuật (Claude đã chọn sau khi xem render.js)
Hiện tại ánh sáng chỉ là lỗ khoét `destination-out` trên mặt nạ tối (`darkness()`), không có màu và không bị che. Phòng mẫu giữ mặt nạ đó và thêm các phần sau.

1. **Bản đồ ướt** (vẽ sẵn 1 lần cho mỗi phòng, canvas phụ 960x640):
   - Các khe giữa viên đá sàn có nước đọng, nét 2–3px theo rãnh của ô sàn x3.
   - Các vũng nước (puddle) mở rộng thành mảng nước có mép không đều.
   - Đá khô là phần còn lại, có nhiễu nhám bằng vài pixel sáng/tối lác đác.
   - Chân tường và chân trụ có dải rêu không đều.
   - Nền giữ màu trầm: độ sáng tối đa của đá giảm 15–20% so với hiện tại, để đom đóm là thứ sáng nhất màn hình.
2. **Lớp ánh sáng màu** (canvas phụ, vẽ bằng `globalCompositeOperation="lighter"` lên cảnh, sau mặt nạ tối):
   - Mỗi đóm không ở quỹ đạo có một quầng vàng xanh rất nhẹ (#d8f27a, alpha khoảng 0.10–0.14, bán kính ≈ flyLight) chiếu lên đá khô.
   - Ở chỗ ướt, quầng này mạnh hơn khoảng 1,8 lần: dùng bản đồ ướt làm mặt nạ bằng `source-atop` trên canvas phụ.
3. **Vệt phản sáng trên nước**:
   - Mỗi đóm lưu khoảng 8 vị trí gần nhất khi bay về.
   - Đoạn nào nằm trên vùng ướt thì vẽ một vệt sáng ngắn, nét 2px, dài khoảng 18–28px, kéo theo sau con đóm và lệch xuống 3px như ảnh phản chiếu.
   - Vệt tắt dần trong khoảng 0,25s.
   - Chỉ vẽ trên nước (dùng mặt nạ bản đồ ướt). Trên đá khô không có vệt, chỉ có quầng nhẹ ở mục 2.
4. **Trụ đá có khối và che sáng**:
   - Mỗi trụ có mặt trên bằng ô rock và mặt đứng phía nam cao 10px, tối hơn mặt trên 30%. Va chạm vẫn đúng như hình chữ nhật cũ.
   - Với mỗi cạnh của trụ: nếu đóm ở phía ngoài cạnh đó và trong khoảng flyLight×1,6 thì tô sáng dải 3–4px dọc cạnh ấy bằng màu vàng xanh, độ mạnh tỉ lệ nghịch khoảng cách.
   - Phía khuất không bị tô sáng.
   - Bóng đổ: trên mặt nạ tối, sau khi đã khoét lỗ, vẽ lại phần tối cho tứ giác bóng mà trụ chiếu ra từ mỗi nguồn sáng (đóm và người chơi). Kéo dài tối đa đến bán kính nguồn đó. Cho phép tối hóa một phần (alpha khoảng 0.7) để không bị gắt.
5. **Đường bay về lệch nhau**:
   - Khi bay về, mỗi đóm có một độ lệch ngang hình cung riêng: biên độ ±6–14px, khác nhau theo chỉ số con, bằng 0 ở hai đầu.
   - Dùng hình sin theo tiến độ quãng bay về, vuông góc với hướng bay.
   - Va chạm tính theo đúng vị trí đã lệch: đó là vị trí thật của đóm. Không đổi tốc độ.
6. **Giữ đọc được nguy hiểm**:
   - Người chơi có viền sáng mảnh 1px khi có trên 3 đóm đang bay về.
   - Mọi tín hiệu báo đòn (quái bắn sáng lên, đạn, dải lao của trùm, vòng khóa) vẽ SAU lớp ánh sáng màu, trên cùng.
   - Thêm cho mọi phòng (góp ý Gemini đã duyệt): dải báo lao của trùm đổi thành lõi cam bán trong suốt (#ff6b1a, alpha 0.22) với viền sáng 2px (#ffb347), có 3 mũi tên chỉ hướng dọc dải và một thanh nạp chạy dọc dải trong 0,9s báo trước. Trùm khi đang báo lao có viền sáng mảnh theo dáng cánh để thấy vị trí.
7. **Hiệu năng**:
   - Không tạo gradient hay canvas mới mỗi khung nếu tránh được.
   - Khung hình phải dưới 16ms với 8 đóm bay cùng lúc.
   - Ghi chú trong BAO_CAO.md cách đã giữ nhẹ.

## Phục vụ chơi thử
`window.debug.demo()`: vào phòng 1 với trạng thái sạch và dựng sẵn một cảnh cố định.
- Người chơi đứng ở bên trái một trụ đá.
- 3 quái đuổi đứng yên trong 2 giây đầu ở bên phải, trên đường sẽ quét.
- Một vũng nước nằm giữa người chơi và chỗ đàn sẽ lơ lửng.

Cảnh này để Claude quay clip đúng lúc: giữ Space khoảng 1s, chạy vòng ra sau trụ rồi thả, sao cho đàn bay về đi qua vũng nước và lượn sát trụ. Ghi trong BAO_CAO.md tọa độ cảnh và chuỗi phím gợi ý.

## Kiểm tra
- `node kiem-tra-m2.cjs` vẫn qua, cùng kết quả mô phỏng.
  - Nếu độ lệch đường bay về làm kết quả mô phỏng thay đổi thì ghi rõ con số mới.
  - Không có quái nào bị trượt mà bản cũ trúng do lỗi.
- `node --check` mọi file.

## Bàn giao
Mục "Phòng mẫu hầm sau mưa" trong BAO_CAO.md: đã làm gì, CONFIG mới, chưa kiểm được gì.
