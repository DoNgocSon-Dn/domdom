# Hướng dẫn hình ảnh

**Phong cách:** 3D voxel pixel (người dùng chọn ngày 2026-12-03: "tất cả 3D thật… nhưng pixel").
- Mọi nhân vật, NPC, đồ vật và cây đều dựng thành khối 3D từ ảnh pixel, trong `three-view.js`:
  - `voxelProp` cho đồ vật, cây và NPC: đắp phồng ảnh mặt trước;
  - `figureGeo` cho anh hùng: mặt trước là ảnh nhìn từ trước, mặt sau là ảnh sau lưng, thêm một khối riêng cho dáng nghiêng; chọn khối theo 4 hướng.
- Các mặt cùng màu nằm liền nhau được gộp lại (greedy meshing). Đồ vật bỏ mặt sau và mặt đáy, vì camera luôn nhìn từ phía nam xuống.
- Khối được kéo cao ×1,35, bù cho camera nghiêng.
- Chỉ còn phẳng: sàn gạch, vòng rune, cánh hoa rơi, bong bóng cảm xúc.
- Viền tối 1px, mảng màu phẳng 2–4 bậc, nhìn từ trên xuống góc 3/4.
- Anh hùng chibi khoảng 2 đầu, mặt và mắt rõ.
- Nhân vật nam phải nhìn ra là nam: tóc ngắn, mặt góc cạnh, vai rộng.

**Lâu đài theo ảnh mẫu của người dùng**
- Đại sảnh: gạch xanh lam hoàng gia, thảm đỏ viền vàng, cờ tím, chân nến vàng, cột trắng-vàng.
- Thư viện: kệ gỗ cao, sách bay.
- Xưởng: sàn bê tông, thùng, lốp, bàn làm việc.
- Phòng nghi lễ: đá tím, vòng rune.
- Ban công: gothic tối, kính màu hổ phách.
- Vườn: cây anh đào khổng lồ trên hồ, cỏ tươi, lối đá trắng.

**Quy trình**
1. AGY in lưới chữ vào `assets/pixel/v3/nguon_*.txt`.
2. `scratchpad/pixel2png.py` đổi lưới chữ sang `assets/pixel/v4/*.png`.
3. PNG được nhúng vào `js/vendor/pixdata.js` (`window.PIX`).

**Cấm**
- Không dùng emoji hay khối hộp trơn làm asset cuối cùng.
- Không sao chép sprite hay nhân vật của game khác, kể cả nhân vật trong ảnh mẫu.
