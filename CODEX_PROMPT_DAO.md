# Vòng đảo mở đầu + nhân vật mới (giao cho Codex)

Mục tiêu chơi thử: **mở game là đứng trên một hòn đảo đá giữa nước đêm, đi bộ thong thả tới miệng hang, rồi đi thẳng vào phòng 1 không bị cắt cảnh. Khung cảnh và hiệu ứng trông chân thật như các phòng hang.** Giữ JS thuần nhiều `<script>`, file:// vẫn chơi được, toàn màn hình như vòng trước. Số mới đặt trong CONFIG (nhóm `C.island`). Không đổi cân bằng của 3 phòng.

## Asset có sẵn (Gemini vẽ, đã đổi PNG)
- `assets/pixel/`: water_a, water_b, shore, grass (16x16 lát nền); reeds 16x16; boulder 24x24; tree 24x32; cave_mouth 48x32. Nguồn: `nguon_dao.txt`. Ảnh ghép thử: `shots/dao_mock.png`.
- `assets/pixel/nv/`:
  - hero_idle_a/b, hero_walk_a/b/c/d (24x24, nhìn sang phải).
  - slug_a/b (24x24, thay chaser), spitter_a/b (24x24, thay shooter; b là há miệng).
  - moth_a/b (40x40, thay boss, hai khung vỗ cánh).
  - Nguồn: `nguon_nhanvat.txt`, `nguon_quai.txt`. Ảnh xem: `shots/nhanvat_preview.png`.
- Phóng tile x3 như hiện tại. Sprite nhân vật/quái x2 (trùm x2: 80px). Căn chân sprite vào tâm va chạm hiện có (không đổi bán kính va chạm). Ảnh chưa nạp xong thì dùng sprite cũ.

## 1. Đảo mở đầu (vùng 0, trước phòng 1)
1. Thế giới đảo lớn hơn màn hình, khoảng 1920x1280 logic. Camera bám người chơi mượt (lerp), không ra ngoài biên thế giới. Phòng hang vẫn 960x640 như cũ.
2. Hình đảo vẽ tay cố định, mép gồ ghề không đều. Lớp nền đi từ cỏ ở giữa, ra viền đá/cát ướt (shore), rồi nước bao quanh mọi phía.
   - Nước không đi qua được (va chạm theo mép đảo). Đóm vẫn bay ra trên nước được nhưng không vượt biên thế giới.
3. Nước sống động:
   - water_a/b luân phiên khoảng 0,6 giây.
   - Viền bọt hoặc gợn sáng mảnh chạy dọc mép đảo, nhấp nhô.
   - Toàn bộ mặt nước tính là vùng ướt: phản chiếu đóm và vệt sáng đọng như phòng hang. Ánh trăng phản chiếu thành vài vệt sáng lấp lánh trôi chậm.
4. Vật có chiều cao: 4–6 tảng đá (boulder), 3–4 cây chết (tree), lau sậy (reeds) ven nước.
   - Đá và cây chặn đường đi ở phần gốc (hình chữ nhật thấp ở chân).
   - Vẽ theo thứ tự y cùng người chơi: đi ra sau cây thì thân cây che người. Khi bị che thì hiện viền mờ của người chơi xuyên qua vật che, để không mất dấu.
   - Mỗi vật có bóng đổ dither.
5. Bầu trời đêm sáng hơn hang: ánh trăng xanh lạnh nhẹ, đủ đọc rõ đảo. Đóm vẫn là nguồn sáng nổi nhất.
6. Không khí:
   - Mưa phùn xiên nhẹ (hạt 1x4px, mật độ vừa).
   - Chạm nước hoặc chạm đá ướt thì bắn vòng gợn nhỏ.
   - Sương mỏng trôi chậm sát mặt nước.
7. Dấu chân: người chơi đi trên shore hoặc đất ướt để lại dấu chân mờ, tắt sau khoảng 3 giây.
8. Không có quái trên đảo. Người chơi vẫn phóng và gọi đóm được để làm quen.
   - Câu hướng dẫn ở góc dưới như hiện nay.
   - Thêm 1 dòng gợi ý nhỏ "Đi vào hang ↑" khi người chơi đứng yên hơn 4 giây.
9. Miệng hang (cave_mouth, có thể x4) nằm ở mép trên đảo, có lối đá dẫn tới. Đi vào miệng hang thì:
   - Bóng tối tăng dần.
   - Chuyển liền mạch sang phòng 1: lướt camera hoặc mờ đen dưới 0,6 giây, không có màn chờ.
   - Người chơi xuất hiện ở cửa vào phòng 1 như hiện nay.
10. Ở lần mở game đầu tiên, intro hiện chồng lên cảnh đảo. Phím R hoặc "Chơi lại" sau khi thua hay thắng thì vào thẳng phòng 1 (chơi lại nhanh). Thêm `debug.goRoom(0)` để vào đảo.

## 2. Nhân vật mới
- Người chơi:
  - Đứng yên thì luân phiên idle_a/b, khoảng 0,5 giây mỗi khung.
  - Đi thì chạy walk_a→d, khoảng 0,1 giây mỗi khung, nhanh chậm theo tốc độ.
  - Lật ngang theo hướng `p.dx`.
- Sên (chaser): slug_a/b theo nhịp bò.
- Cóc than (shooter): spitter_a lúc bình thường, spitter_b trong thời gian báo trước khi bắn.
- Bướm Đêm: moth_a/b vỗ cánh khoảng 0,15 giây mỗi khung, nhanh hơn khi báo lao.
- Giữ mọi tín hiệu hiện có: chớp trắng khi trúng, viền khi ở gần, viền mờ trùm, nhấp nháy bất tử.

## Kiểm tra
- `node --check` mọi file. `node kiem-tra-m2.cjs` vẫn bắt đầu từ phòng 1 và cho cùng kết quả (104 giây, còn 2 tim) hoặc ghi số mới.
- Kiểm thử thêm: không đi xuống nước được; đi vào miệng hang thì tới phòng 1 với đủ đóm và tim; R sau khi thua thì vào phòng 1.
- Đo khung hình trên đảo khi 8 đóm bay về, mục tiêu dưới 16 ms ở cửa sổ 1920x1080.

## Bàn giao
Mục "Đảo mở đầu" ngắn trong BAO_CAO.md: đã làm gì, CONFIG mới, chưa kiểm được gì.

## 3. Bổ sung: tươi sáng hơn, nhiều môi trường (người dùng yêu cầu, ưu tiên hơn bảng màu đêm ở mục 1)
Asset sáng ở `assets/pixel/sang/` (nguồn `nguon_sang_a.txt`, `nguon_sang_b.txt`; ảnh ghép thử `shots/sang_mock.png`):
- Ngoài trời ban ngày: dwater_a/b, dshore, dgrass_a/b, tallgrass_a/b (2 khung gió), dtree 32x40.
- Tuyết: snow_a/b, pine 32x40, snowrock 24x24.
- Hang: cavefloor, icefloor, crystal, dustpile.

1. **Đảo** dùng bộ ngày, thay bộ đêm (water_a/b, shore, grass):
   - Nắng mềm, không có lớp tối. Đóm vẫn phát sáng, có quầng nhẹ cộng màu.
   - Cỏ cao đung đưa theo gió, mỗi bụi lệch pha nhau, rạp xuống khi người chơi hay đóm đi qua.
   - Bướm hoặc hạt phấn hoa bay lững lờ.
   - Bỏ mưa, thay bằng lá rơi thưa và bóng mây trôi chậm trên mặt đất.
2. **Mỗi phòng một môi trường**, cân bằng gameplay giữ nguyên:
   - Phòng 1: hang rêu ướt như hiện tại.
   - Phòng 2: hang băng tuyết. Nền icefloor/snow, có crystal phát sáng xanh lơ, tuyết rơi lất phất qua khe trần. Thông, đá tuyết ở mép phòng. Dấu chân in trên tuyết, mờ sau khoảng 4 giây.
   - Phòng 3: hang bụi sâu (cavefloor, dustpile). Hạt bụi lơ lửng lấp lánh trong vùng sáng. Đóm bay qua thì bụi cuộn lên.
3. **Hang sáng hơn hiện tại:**
   - Ánh sáng nền khoảng 45–55%, ấm hơn, đọc rõ nền và vật.
   - Quái ở xa vẫn mờ (giữ quy tắc chỉ thấy rõ khi ở gần) nhưng thấy được dáng tối.
   - Đóm vẫn là nguồn sáng nổi nhất.
4. Viền tối 1px quanh mọi sprite có chiều cao. Bóng đổ dither màu xanh tím, không dùng màu đen.
