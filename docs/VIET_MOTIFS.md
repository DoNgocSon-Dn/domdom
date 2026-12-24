# Họa tiết Việt trong Hầm Đom Đóm

Các chi tiết dưới đây là cách điệu cho góc nhìn từ trên xuống của game. Kích thước, màu, vật liệu và bố cục được chọn để nhìn rõ khi di chuyển.

- Mặt trống ở Sảnh Anh Hùng, thảm và đường lát trong vườn dùng cùng một mẫu trong `js/viet-motifs.js`. Mặt trời 14 tia lấy cảm hứng từ [trống Ngọc Lũ, Bảo tàng Lịch sử Quốc gia](https://baotanglichsu.vn/vi/Articles/1001/19707/bao-vat-quoc-gia-viet-nam-trong-djong-ngoc-lu.html). Số vành, số chim và dáng chim được giản lược để vừa mặt trống nhỏ. Tránh dùng mẫu game làm bản vẽ phục dựng hiện vật.
- Đèn treo trên cột sảnh, ở quầy hàng và trên lối đi dùng hình khối tròn với các nan và tua rủ. Tham khảo [đèn lồng ở Hội An, Trung tâm Bảo tồn Di sản Văn hóa Thế giới Hội An](https://hoianheritage.net/vi/trao-doi-chuyen-nganh/chuyen-de-nghien-cuu-trao-doi/den-long-trong-tet-trung-thu-o-hoi-an-1168.html). Màu đèn thay đổi theo từng khu.
- Bốn góc mái cong ở khu thú cưng lấy cảm hứng từ hình dáng mái [đình Đồng Hạ, Cục Di sản văn hóa](https://dsvh.gov.vn/dinh-dong-ha-tinh-hung-yen-3374). Mái trong game chỉ mô phỏng đường nét bên ngoài.
- Thuyền thúng, nón lá, sen và gốm men lam là chi tiết trang trí. Chúng không gắn với một hiện vật, niên đại hay làng nghề cụ thể.

Khi thay đổi kích thước, kiểm tra lại che khuất ở hai dải đèn vườn và mái khu thú cưng. Chân trống dùng vị trí bồn cây cũ trong `HUB.wingPots`. Không cần thêm vật cản hay trường lưu mới.


## Động Hội Xuân

Mỗi phòng là một mô hình trưng bày thu nhỏ. Đây là một sân hội tưởng tượng, quy tụ các vùng khác nhau. Đèn lụa, đồ án mặt trống và cây nêu tạo nét chung. Cách bố trí không mô phỏng nghi thức hay khuôn viên di tích thật.

- Mô hình [Chùa Cầu, Hội An](https://hoianheritage.net/uploads/download/files/chua-cau-hoi-an3.pdf#page=71) thể hiện nhịp cầu, mái ngói và dòng nước. Đây là một công trình gắn với giao lưu văn hóa ở Hội An.
- [Khuê Văn Các, Văn Miếu](https://www.vanmieu.gov.vn/vi/visit/architecture/khue-van-pavilion) có bốn trụ, gác gỗ với ô cửa tròn và hai tầng mái. Tỉ lệ và độ cao trong game đã chỉnh cho góc camera.
- [Trống Ngọc Lũ](https://baotanglichsu.vn/VI/Articles/1001/28538/bao-vat-quoc-gia-viet-nam-trong-djong-ngoc-lu.html) gợi ý cho mặt trống 14 tia. Các vòng hoa văn và thân trống đã được giản lược.
- Ba nhạc cụ bằng đồng trên giá gỗ gợi đến [Không gian văn hóa cồng chiêng Tây Nguyên](https://ich.unesco.org/en/RL/space-of-gong-culture-00120). Giá trưng bày và số lượng do game chọn. Các bình đất nung gợi đến [nghệ thuật làm gốm của người Chăm](https://ich.unesco.org/en/RL/art-of-pottery-making-of-cham-people-01574). Danh hiệu di sản phi vật thể nói về thực hành văn hóa và kỹ năng của cộng đồng.
- Các phòng còn lại trưng bày nón lá, hoa sen, bánh chưng, đào và mai. Tham khảo [Tết Việt Nam](https://vietnam.travel/things-to-do/tet-tradition-reunion-taste/). Các chủ đề này được xếp chung với di sản để kể chuyện trong game, không phải danh mục di sản được UNESCO ghi danh.

### Rối sân hội và Tổ Lái Jét Jét

Năm đối thủ là rối tưởng tượng. Bánh Chưng lăn trên mặt sân, Trâu Đất húc, Én Xuân bổ nhào, Đèn Lụa ngắm đón đường chạy và Trống Hội dậm đất. Tạo hình dùng chung khối 3D giữa WebGL và Canvas trong `js/tet-foes.js`. Các vai trò chiến đấu cũ giúp chúng tham gia đội hình, mang đặc tính tinh anh và nhận hiệu ứng từ kỹ năng.

Đầu lân và tiếng trống trên sân lấy cảm hứng từ [múa lân dịp Tết, TTXVN](https://www.vietnamplus.vn/ron-rang-mua-lan-su-rong-mang-may-man-ngay-xuan-post927534.vnp). Tổ Lái Jét Jét là nhân vật hài hư cấu. Xe, trang phục, chiêu rê đuôi quét pô và cú lao nối tiếp do game sáng tạo.

## Nhà Giả Kim và Pháp Sư Linh Hồn

- Nhà Giả Kim mặc áo dài đỏ có hai tà, họa tiết sen và nón lá. Nón chia hai khe cho tai cáo, có quai lụa và một bông hoa năm cánh. Tham khảo [áo dài và nón lá, Vietnam Tourism](https://vietnam.travel/things-to-do/12-traditional-vietnamese-souvenirs/).
- Pháp Sư Linh Hồn mặc áo dài nam cách điệu theo áo ngũ thân, có cổ đứng và năm khuy, phối khăn đóng sẫm. Tham khảo [Sở Văn hóa và Thể thao Huế](https://svhttdl.hue.gov.vn/tin-trong-tinh/ao-dai-trong-van-hoa-hue-tu-di-san-den-bieu-tuong-song-dong-cua-ban-sac.html). Họa tiết chim, sóng nước và ngọc cài là thiết kế cho game.
- Dựng từng bộ với `blender -b --factory-startup -P tools/keeper.py -- <thư_mục> --kim --render` hoặc đổi `--kim` thành `--hon`. Áo và mũ nằm trong `tools/viet_attire.py`. Sau đó chạy `blender -b <file.blend> -P tools/engineer_portraits.py -- --kim` hoặc `--hon` để xuất chân dung tương ứng. Dùng `node tests/kim.cjs` để kiểm tra khoảng hở tai và nón.

## Y phục cư dân và lính gác

Mẫu của Trực và Vân dùng nón dấu đỏ có chóp, áo tay chẽn, đai và xà cạp. Áo của người làm vườn và họa sĩ có hai vạt trước, yếm và dải thắt lưng. Tham khảo [Đoàn Thị Tình, Trang phục Việt Nam, phần quân phục](https://fgd.iuh.edu.vn/wp-content/uploads/2021/04/trang_phuc_vn_p1_5911.pdf#page=124), [phần áo tứ thân và khăn vấn](https://fgd.iuh.edu.vn/wp-content/uploads/2021/04/trang_phuc_vn_p1_5911.pdf#page=135) và [tư liệu về hội thi nấu cơm của Bảo tàng Lịch sử Quốc gia](https://baotanglichsu.vn/vi/Articles/1508/48878/thi-nau-com-net-van-hoa-ngay-xuan-o-mien-que-quan-ho.html).

Các màu theo từng chốt, ngọc cài, hoa trang trí, giáp và họa tiết khiên thuộc thế giới giả tưởng của game. Không dùng chúng để suy ra cấp bậc hoặc đồng phục lịch sử.
