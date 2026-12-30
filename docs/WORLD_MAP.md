# Bản đồ lâu đài và vườn

Kích thước 1920×2240, trục y hướng xuống. Các vùng khai báo ở `HUB.zones` trong `js/hub.js`.

| Vùng | Khung (x, y, rộng, cao) | Anh hùng | Đồ tương tác |
|---|---|---|---|
| Xưởng cơ khí | 24, 24, 596, 495 | Kỹ Sư | Đe rèn có búa máy, thợ rèn |
| Phòng nghi lễ | 1300, 24, 596, 495 | Pháp Sư | Pha lê nâng cấp |
| Thư viện | 24, 550, 596, 530 | Phù Thủy Sương | Sách, thủ thư |
| Ban công · Cổng dungeon | 1300, 550, 596, 530 | Nữ Hoàng | Cổng dungeon |
| Đại điện | 620, 24, 680, 426 | Hiệp Sĩ | Ngai, rương, người giao nhiệm vụ |
| Sảnh Anh Hùng | 820, 450, 280, 630 | Nơi gặp nhau | Bệ đom đóm để đổi anh hùng |
| Hành lang đèn | 620, 450, 680, 630 | Người Gác Đèn | |
| Vườn thảo dược | 0, 1100, 640, 490 | Nhà Giả Kim | Luống thảo dược, người làm vườn |
| Vườn anh đào | 1280, 1100, 640, 490 | Ninja | Chuồng thú cưng |
| Sân luyện kiếm | 0, 1720, 640, 520 | Kiếm Khách Gió | 3 hình nộm |
| Bãi bắn cung | 1060, 1720, 220, 520 | Cung Thủ | Ghế đá |
| Hồ cá | 1280, 1720, 640, 520 | | Câu cá |
| Đài phun nước | Tâm 960, 1620 | Nơi gặp nhau | |

Người chơi bắt đầu tại (960, 820). Ở ban công, phím 1–4 đổi chế độ và màu cổng. E đưa người chơi thẳng vào hầm ngẫu nhiên. Vị trí trở về là (1560, 865).

### Hầm và sân hội

Cổng rút ngẫu nhiên một trong 12 cảnh với xác suất như nhau. Ba vùng phố gồm Phố Cổ Hà Nội (hệ Thu), Phố Cổ Hội An (hệ Bướm Đêm) và Hẻm Sài Gòn (hệ Nấm). Trong mỗi vùng hệ tương ứng, màn thứ hai đưa người chơi đến phố nếu màn đầu chưa vào phố đó. Mỗi tầng phố thường xáo trộn 10 mẫu phòng theo seed. Boss Rush giữ hai phòng như các vùng khác.

Mỗi đợt thường có đủ năm vai trò của khu phố. Quái phân thân và viện binh cũng dùng đội hình của khu phố đó. Phòng cuối có hai đợt, trùm phụ rồi trùm chính. Boss Rush chỉ giữ trùm chính. Trùm đổi chiêu khi còn nửa máu.

| Khu phố | Trùm phụ | Trùm chính |
| --- | --- | --- |
| Hà Nội | Xe Trà Đá | Rùa Thành Cổ |
| Hội An | Thúng Bão Tố | Hồn Biển |
| Sài Gòn | Xe Hủ Tiếu Gõ | Ba Gác Độ |

Thứ tự trong `streetRoles` và `streetRoster` khớp với bảy mẫu mỗi miền trong `js/street-meshes.js`. `js/street-models.js` phát chuyển động Blender. `js/street-foes.js` xử lý đòn đánh và dấu hiệu cảnh báo.

Trong `js/floor.js`, `cell.block` chọn bố cục và tên khu phố. `cell.frontage` là phần va chạm của hai dãy hàng, được ghép vào `cell.pillars` trước khi tính vị trí quái. `js/street-view.js` dựng nhà, đường, bờ kè và vật cản. `js/cavern.js` nối các cửa bằng cầu gỗ hoặc đường nhựa.

 Động Hội Xuân có bốn bố cục riêng trong `js/floor.js`, giữ hiệu ứng mùa và phần thưởng hệ Thu. Tầng hội có năm mẫu quái riêng, trùm Tổ Lái Jét Jét luôn giữ phòng Trống đồng Ngọc Lũ. Trận này nằm trong số màn hiện có. Ở Boss Rush, trùm hội thay trùm của lượt đó. Khi chưa gặp ở cổng, sân hội xuất hiện ở màn thứ tư của vùng hệ Thu, hoặc trận thứ ba của vùng đó trong Boss Rush. Hành trình thường có mười phòng, Boss Rush chỉ giữ lối vào và phòng trùm.

- `js/tet-court.js` dựng sân, di vật, cây và đèn. `js/tet-landmarks.js` dựng Chùa Cầu và Khuê Văn Các. Xem nguồn trong `VIET_MOTIFS.md`.
- `js/cavern-details.js` đặt các cụm trang trí lên đỉnh đá còn trống trong tám cảnh cũ. `js/chamber-props.js` dựng bẫy theo trạng thái mô phỏng của `js/arena.js`.
- Kiểm tra bằng `node tests/tet-foes.cjs`, `node tests/tet.cjs`, `node tests/campaign.cjs`, `node tests/expedition.cjs`, `node tests/arena.cjs` và `node tests/chamber-props.cjs`.

### Dựng và kiểm tra lâu đài

- `js/castle-wings.js` vẽ hoa văn vào ảnh sàn chung và dựng các vật thể chuyển động. `js/ritual.js` phụ trách Phòng nghi lễ.
- `js/royal-garden.js` vẽ nền và dựng cảnh vườn, gồm đài sen, chuồng thú, guồng nước và sân tập. Vị trí bồn hoa dùng chung với va chạm trong `HUB.borders`.
- `updateLighting` trong `js/three-view.js` lấy giờ từ `hubState.time01`. Mặt trời đi từ đông (+X) qua đỉnh vào giữa trưa rồi xuống phía tây. Ban đêm bóng mờ dần dưới ánh trăng. Hướng sáng trong hầm phụ thuộc vùng.
- `js/hub.js` quản lý vị trí tương tác và va chạm. Khi dời đồ nội thất, kiểm tra cả điểm làm việc trong `js/hero-life.js`.
- Chạy `node tests/castle-routes.cjs` để kiểm tra đường đi từ sảnh tới các điểm tương tác và `node tests/castle-life.cjs` để kiểm tra đường đi của cư dân.
