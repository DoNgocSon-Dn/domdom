# Hành vi anh hùng sống

Code nằm ở `js/hero-life.js`. Hàm `tickHeroLife` được gọi từ `tickHub`, còn hình ảnh do `lifeFigure` trong `js/three-view.js` vẽ.

## Các trạng thái
| Trạng thái | Diễn biến |
|---|---|
| Idle | Đứng chờ 1,5–3 giây, rồi chọn việc tiếp theo |
| Walk | Đi theo đường tìm được trên lưới 40px, đường được nắn thẳng chỗ không vướng |
| Work, Practice, Rest | Làm hoạt động tại chỗ trong 7–14 giây, mỗi loại có động tác riêng: gõ nhịp, lao tới, ngồi thở |
| Socialize | Hai anh hùng cùng khu hẹn gặp ở Sảnh chính hoặc đài phun nước, quay mặt vào nhau, hiện bong bóng ♪ hoặc … |
| React | Khi người chơi tới gần dưới 70px: dừng lại, quay mặt về phía người chơi, hiện "!" |
| Interact | Khi người chơi bấm E: mở bảng chọn Chọn / Trò chuyện / Thông tin |
| ReturnToActivity | Khi người chơi đi xa trên 110px: quay về việc đang làm dở, còn bao nhiêu thời gian thì làm tiếp bấy nhiêu |

## Luật
- **Chọn việc:** mỗi anh hùng có 4 hoạt động (`HERO_LIFE`), chọn theo trọng số. Ban đêm nghỉ nhiều gấp 3. Việc vừa làm xong ít được chọn lại.
- **Không kẹt:** nếu đứng yên quá 0,8 giây khi đang đi, anh hùng đi thẳng tới điểm kế tiếp.
- **Không cản người chơi:** anh hùng không phải vật cản.
- **Không trùng:** anh hùng người chơi đang dùng sẽ ẩn khỏi lâu đài. Khi đổi sang anh hùng khác, người cũ quay về phòng của mình.

## Kiểm tra
Cho chạy 900 giây mô phỏng và yêu cầu:
- 9 anh hùng, mỗi người làm ít nhất 3 hoạt động;
- có ít nhất một lần trò chuyện;
- dưới 1% số lần lấy mẫu rơi vào vật cản;
- phản ứng và quay về đúng khi người chơi tới gần rồi đi xa.
