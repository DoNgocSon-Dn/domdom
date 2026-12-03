# Hầm Đom Đóm — Mốc 2 (giao cho Codex)

Mốc 1 đã được duyệt (index.html + game.js hiện có). Mở rộng nó thành MỘT lượt chơi trọn vẹn 3–5 phút. Vẫn HTML Canvas + JavaScript thuần, không thư viện, không build, mở index.html là chơi.

## GIỮ NGUYÊN (không được làm hỏng)
- Toàn bộ cơ chế đàn đóm, ánh sáng, đường ngắm đứt đoạn, combo xN/bíp/rung/dừng hình, câu hướng dẫn hiện tại.
- Bốn trường hợp thả nút (mới phóng 1 con, đang bay đi, mất focus/ẩn tab, thả chuột ngoài canvas).
- Mọi số chỉnh được vẫn nằm trong CONFIG ở đầu game.js (thêm mục mới vào đó).

## PHẠM VI MỐC 2 (chỉ làm đúng những thứ này)
1. **Ba phòng nối tiếp**, cùng kích thước 960x640, mỗi phòng một bố trí cột đá khác nhau (giữ cột ở chỗ không chặn hẳn đường đi). HUD đổi "Đợt" thành "Phòng x/3 · Đợt y".
   - **Phòng 1**: chỉ quái đuổi chậm của Mốc 1. Đợt 1: 3 con xếp dọc bên phải. Đợt 2: 3 trái + 3 phải.
   - **Phòng 2**: thêm **quái bắn**: máu 3, tốc độ 45px/s, giữ khoảng cách ~220px với người chơi; mỗi 2,4s sáng lên báo trước 0,6s rồi bắn 1 viên đạn chậm 150px/s về phía người chơi. Đạn trúng = mất 1 tim; đạn biến mất khi chạm tường/cột. Đạn phải dễ thấy cả ngoài vùng sáng: hình vòng tròn rỗng sáng, viền tối, KHÔNG phân biệt chỉ bằng màu đỏ/lục. Hình quái bắn phải khác hẳn quái đuổi về hình dạng. Đợt 1: 3 quái đuổi + 1 quái bắn. Đợt 2: 4 quái đuổi + 2 quái bắn.
   - **Phòng 3**: **trùm Bướm Đêm**: máu 24, to (bán kính ~30px), lượn chậm 40px/s quanh người chơi. Chu kỳ: mỗi ~3s, dừng lại, vẽ dải báo trước mờ rộng bằng thân trùm dọc theo đường sẽ lao trong 0,9s (trùm rung nhẹ), rồi lao thẳng 620px/s đến khi chạm tường/cột; sau đó choáng 1,1s (vẽ rõ trạng thái choáng). Chạm người chơi = mất 1 tim. Thanh máu trùm hiện ở trên đỉnh phòng. Đóm gây sát thương lên trùm như quái thường (mỗi đóm trúng trùm 1 lần mỗi chiều bay).
2. **Chọn nâng cấp** sau khi xong phòng 1 và phòng 2: màn hình phủ hiện 2 thẻ, chọn bằng chuột hoặc phím 1/2:
   - "Thêm 2 đom đóm" (count +2).
   - "Đóm to hơn khi bay về" (bán kính va chạm và hình vẽ của đóm khi đang bay về x1,8).
   Có thể chọn cùng loại hai lần (cộng dồn). Qua mỗi phòng hồi 1 tim (tối đa 3). Khi màn chọn đang hiện, game dừng và không nhận nút phóng; đóm đang bay được gom về ngay.
3. **Màn thắng**: "Bạn đã thắng!", thời gian chơi, combo cao nhất. **Màn thua**: "Bạn đã thua ở phòng x", thời gian, combo cao nhất. Cả hai có nút "Chơi lại (R)"; R hoặc nút đều bắt đầu lại ngay từ phòng 1, xóa hết nâng cấp.
4. Ánh sáng: khi số đóm thay đổi do nâng cấp, công thức quầng sáng vẫn dùng (số đóm đã phóng × lightCost), tối thiểu minLight.

## KHÔNG LÀM
Bản đồ ngẫu nhiên, nhiều nhân vật, vật phẩm, vũ khí khác, lưu tiến trình, âm nhạc nền.

## KIỂM TRA (tự kiểm bằng mô phỏng nếu không mở được trình duyệt; Claude sẽ tự chơi thử)
- Đi hết 3 phòng thắng được; trùm thấy được báo trước và né được.
- Màn chọn nâng cấp xuất hiện đúng 2 lần, cả hai nâng cấp có tác dụng thấy được.
- Thua ở phòng bất kỳ rồi bấm R: về phòng 1, đủ 3 tim, đúng 6 đóm.
- Bốn trường hợp thả nút vẫn đúng.
- Để Claude kiểm thử dễ: đặt `window.debug = { goRoom(n) }` để nhảy thẳng tới phòng n (1–3) với trạng thái sạch.

## BÀN GIAO
Cập nhật index.html/game.js. Viết thêm mục "Mốc 2" vào BAO_CAO.md: đã làm gì, đã kiểm tra gì (đạt/chưa đạt, lý do), CONFIG mới, lỗi còn biết.
