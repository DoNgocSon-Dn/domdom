# Đối chiếu mỹ thuật tại thư viện

[Ảnh game và phòng mẫu](comparison.png) · [10 anh hùng trong game](existing-roster.png) · [Nhận xét của AGY cho từng bộ nhân vật và robot](../assets/pixel/v3/nguon_benchmark_audit.txt)

| Thành phần | Điều quan sát được trong game và mã nguồn | Thay đổi để thử trong phòng mẫu |
|---|---|---|
| Camera | Khi chụp ở 1000×640, trình duyệt báo PerspectiveCamera, FOV 28°, zoom 0,72, khung WebGL rộng 500 pixel. Trong sảnh, góc nghiêng tiến tới 66,6°. Trên ảnh dàn nhân vật, mũ và tóc chiếm nhiều diện tích hơn mặt và ngực. | Chiếu trực giao từ tọa độ sàn lên màn hình, mỗi 3 đơn vị chiều sâu thành 2 pixel, tương ứng góc nâng khoảng 42°. Nhân vật cùng kích thước khi đi từ gần ra xa. |
| Mật độ điểm ảnh | Hàm texOf áp mipmap tuyến tính và anisotropy cho bề mặt, nearest cho sprite. Sàn của sảnh là texture canvas trên một mặt phẳng. Anh hùng sử dụng khối voxel cạnh 2,25 đơn vị, riêng robot 2,6. | Tất cả asset phòng được vẽ ở kích thước đích. Một texel của sàn, viền bàn và tóc chiếm đúng một pixel trên khung 216×144. Toàn phòng được phóng theo bội số nguyên khi đủ chỗ. |
| Đồ đạc và chiều sâu | Kệ có mặt trước bằng texture và bộ khung dựng khối. Bàn, ghế dùng hình khối ghép. Khi đặt cạnh tóc voxel, cạnh đồ gỗ và các cụm màu trên tóc có độ chi tiết khác nhau. | Kệ, bàn, ghế và chậu cây có mặt trên vẽ sẵn, điểm neo tại chân và thứ tự che khuất theo chiều sâu. Độ dày gỗ đọc được nhờ dải sáng ở mép trên. |
| Ánh sáng | Renderer dùng ACES, đèn bán cầu, đèn hướng, point light và bóng PCF mềm. Sảnh phối vật liệu Lambert với Basic. Hai vật cạnh nhau có thể phản ứng khác nhau với nguồn sáng. | Sáng từ góc trên trái bằng cụm pixel vẽ vào từng asset. Bóng tiếp xúc lệch dưới phải. Màu vàng sáng nhất dành cho đèn và đom đóm. |
| Menu | Hai màn dùng hai JPEG phủ toàn khung cùng lớp UI riêng. | Hai màn dùng chung một cảnh vẽ của AGY. Menu đặt tiêu đề ở vùng tối, màn chế độ dùng nút có chữ và nút quay lại. Chơi đơn dẫn vào phòng mẫu. |

Ảnh game hiện tại lấy từ bản chạy thật, đưa nhân vật tới thư viện trong một phiên trình duyệt riêng. Các ảnh dàn nhân vật dùng cùng camera và vị trí. Ảnh phòng mẫu lấy trực tiếp từ canvas sau khi di chuyển. Đây là so sánh hai cách thể hiện ở hai bố cục, không phải cùng một camera hoặc cùng một khung cảnh.

Phạm vi duyệt gồm một hướng nhìn trước và sau của Người Gác Đèn, vật liệu đá, gỗ, lá, ánh đèn, hai màn menu và cách che khuất khi di chuyển. Đổi hướng ngang sử dụng lật hình. Chiếu sáng và bóng trong phòng mẫu được vẽ sẵn; khả năng thích ứng với chu kỳ ngày đêm của game cần một phép thử riêng nếu chọn hướng này.
