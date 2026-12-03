**Giả thuyết nền:** (1) Đảo Cỏ Vàng là sảnh nên không có buff/debuff; (2) 3 tầng chiến đấu hiện có + đề xuất tầng 4 (*Đầm Nấm Mưa*); (3) chưa biết chi tiết 3 chiêu Q nên giả thuyết giá Mana theo 3 mức nhẹ/vừa/nặng; (4) đàn đom đóm phóng tới điểm đích rồi gọi về theo đường thẳng.

### A) Sinh tầng lưới 4x4, Cầu khóa/mở & Minimap *(Phong cách Đảo Đom Đóm)*
- **Sinh tầng 4x4:** Bắt đầu tại ô `(1,1)` làm **Phòng Khởi Đầu**, loang ngẫu nhiên (BFS/random walk) tạo **7–9 đảo** liên thông. Phân loại: **1 Khởi Đầu**, **1 Trùm** (xa gốc nhất theo số bước), **1 Rương** (ưu tiên ngõ cụt gần giữa), **4–6 Chiến Đấu** *(giả thuyết: đổi 1 phòng chiến đấu thành Đền Nghỉ nếu tầng ≥8 đảo)*.
- **Tín hiệu cầu khóa/mở *(thân thiện mù màu đỏ-lục — kết hợp hình khối + sáng/tối + chuyển động)*:**
  - *Cầu khóa:* Ván cầu dựng nghiêng thành rào chữ `X`, 2 đèn lồng đầu cầu tắt tối kèm viền tím đậm; nhân vật chạm vào bị đẩy nhẹ + tiếng gỗ cọt kẹt.
  - *Cầu mở:* Ván cầu hạ phẳng nối liền 2 đảo, đèn lồng bật sáng vàng ấm, đom đóm nhỏ bay dọc 2 bên cầu chỉ hướng đi.
- **Minimap ô vuông 4x4:** Ô viền trắng dày + chấm tròn = vị trí hiện tại; dấu `✓` = đã dọn; `?` = chưa vào (nối cầu với phòng đã dọn); hình hộp có nắp = Rương; hình vương miện/sừng = Trùm; vạch liền = cầu mở, vạch đứt = cầu tới phòng chưa mở.

### B) Bảng Buff / Debuff theo môi trường *(hệ số đơn giản, dễ code)*
| Môi trường | Buff | Debuff |
| :--- | :--- | :--- |
| **Đảo Lá Thu** | Tốc độ phóng & gọi đom đóm `+20%` | Tốc chạy giảm `-15%` khi đàn đom đóm đang ở xa |
| **Đảo Tuyết** | Đom đóm gọi về gây `+25%` sát thương | Sàn băng giảm ma sát (hệ số trượt `0.85` khi dừng) |
| **Hang Bướm Đêm** | Chiêu Q giảm `-20%` Mana tiêu hao | Tầm nhìn hẹp: sáng rõ bán kính `9` ô, ngoài tối `60%` |
| **Đầm Nấm Mưa *(đề xuất)*** | Quái chết rớt thêm `+1` hạt Mana | Mưa làm đom đóm ở xa tự gọi về sau `3.5s` |

### C) Thông số Mana *(giả thuyết cân bằng khởi điểm)*
- **Mana tối đa:** `100` (hồi đầy `100` khi sang tầng mới; hiển thị thanh lam sáng ngay dưới thanh máu).
- **Giá chiêu Q (3 anh hùng nữ — giả thuyết):** Anh hùng 1 (ra đòn nhanh): `25` Mana; Anh hùng 2 (diện rộng/khống chế): `40` Mana; Anh hùng 3 (bùng nổ mạnh): `50` Mana (kèm hồi chiêu `1.5s` tránh bấm đè).
- **Hồi Mana:** Quái thường chết rớt hạt lam phát sáng (`+10` Mana/hạt, tự hút trong bán kính `4` ô); quái lớn/golem rớt `+25` Mana; gọi đom đóm quét trúng `≥3` quái cùng lúc cộng thẳng `+5` Mana.

### D) Quái mới & Trùm theo môi trường *(báo trước `0.7–0.9s`, dáng xếp hộp voxel)*
- **Đảo Lá Thu:**
  - *Quái mới — Bọ Rùa Gai:* Mai nửa hộp đỏ-đen, 4 chân khối ngắn. Cuộn tròn lóe vòng trắng (`0.7s`) rồi lăn thẳng tới chạm tường.
  - *Trùm — Bù Nhìn Rơm:* Thân cọc gỗ, nón lá hộp rộng vành, 2 tay cành dài. Đòn 1: vạch quạt cam (`0.8s`) quét lưỡi gió; Đòn 2: 4 vòng đất nứt (`0.9s`) phun cột lá xoáy.
- **Đảo Tuyết:**
  - *Quái mới — Sói Băng:* Thân hộp dài trắng-lam, mõm nhọn, đuôi khối dựng. Ngồi thụp vẽ mũi tên sàn (`0.7s`) rồi vồ thẳng tầm ngắn.
  - *Trùm — Hải Mã Băng:* Thân hộp mập lam nhạt, 2 ngà khối trắng, vây bẹt. Đòn 1: vạch nứt thẳng (`0.8s`) trồi dãy gai băng; Đòn 2: bóng tròn lớn trên sàn (`0.9s`) rồi giậm sóng đẩy lùi.
- **Hang Bướm Đêm:**
  - *Quái mới — Nhện Đèn Lồng:* Bụng hộp phát sáng vàng ở đuôi, 6 chân que gập. Chiếu tia ngắm mảnh (`0.7s`) rồi bắn kén tơ làm chậm.
  - *Trùm — Bướm Đêm Chúa *(nâng cấp 2 đòn)*:* Thân hộp tím đậm, 2 cánh bản to họa tiết mắt sáng. Đòn 1: vạch thẳng (`0.7s`) lao xuyên phòng; Đòn 2: 6 tia rẽ quạt (`0.9s`) tung vòng bụi phấn bay chậm.
- **Đầm Nấm Mưa *(đề xuất)*:**
  - *Quái mới — Cóc Nấm:* Thân hộp xanh lùn, mũ nấm chấm trắng trên lưng. Phồng vòng tròn quanh thân (`0.8s`) rồi nổ khí độc tầm gần.
  - *Trùm — Rùa Cổ Thụ:* Mai hộp rêu xanh gắn 2 cụm nấm sáng, đầu hộp rụt được. Đòn 1: vạch ziczac (`0.8s`) trượt mai nảy tường 2 lần; Đòn 2: gom sáng hình nón (`0.9s`) phun 3 luồng bọt nước.

**Cần xác nhận trước khi thiết kế chi tiết:** (1) Giữ 3 tầng chiến đấu hay thêm *Đầm Nấm Mưa*? (2) Chiêu Q thực tế của 3 anh hùng là gì để chốt giá Mana? (3) Có cần phòng Đền Nghỉ không?
