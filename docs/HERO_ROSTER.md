# Đội hình anh hùng

Có 10 anh hùng: 7 nữ, 3 nam. Dữ liệu nằm ở `C.heroes` trong `js/config.js`. Mã người chơi không ghi cứng tên anh hùng nào.

| id | Tên | Giới | Phòng | Chiêu Q (`skill.kind`) |
|---|---|---|---|---|
| den | Người Gác Đèn | Nữ | Hành lang đèn | Đèn Bừng Sáng (`flash`): làm choáng |
| suong | Phù Thủy Sương | Nữ | Thư viện | Vòng Băng (`ice`): làm chậm và gây sát thương |
| gio | Kiếm Khách Gió | Nữ | Sân luyện kiếm | Lốc Gió (`wind`): lướt chém |
| lua | Hiệp Sĩ Ánh Lửa | Nam | Đại điện | Khiên Đom Đóm (`shield`): vòng chặn đạn |
| kysu | Kỹ Sư Cơ Giáp | Nữ | Xưởng cơ khí | Quá Tải Cơ Giáp (`mech`): đóm bay nhanh gấp 1,5 lần, miễn làm chậm |
| ninja | Ninja Bóng Đêm | Nữ | Vườn anh đào | Ẩn Thân Phân Thân (`stealth`): bất tử 2,5 giây, phân thân nổ sau 3 giây |
| cung | Cung Thủ Rừng Xanh | Nam | Bãi bắn cung | Mưa Tên (`rain`): 6 lượt sát thương vùng trong 1,5 giây |
| hon | Pháp Sư Linh Hồn | Nam | Phòng nghi lễ | Đạo Quân Linh Hồn (`summon`): 3 lính linh hồn trong 8 giây |
| kim | Nhà Giả Kim | Nữ | Nhà kính | Bão Giả Kim (`poison`): 3 mây độc, hồi 1 tim |
| nguyet | Nữ Hoàng Huyết Nguyệt | Nữ | Ban công | Huyết Nguyệt (`moon`): +1 sát thương, hút máu, vòng lưỡi hái |

**Hình ảnh**
- Trong WebGL, `sculptHero` dựng mô hình 3D pixel gồm đầu, thân, hai tay và hai chân. Trang bị gắn vào tay. Nhân vật xoay theo hướng di chuyển.
- Khi dùng Canvas 2D, game dùng `assets/pixel/v5/roster_<id>.png`, gồm 4 cột × 11 hàng, mỗi khung 48×64.
- Kỹ Sư có mô hình robot riêng trong hầm. Trong lâu đài cô đi bộ.
