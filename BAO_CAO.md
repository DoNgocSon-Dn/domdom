# Hầm Đom Đóm — Báo cáo Mốc 1

Mở `index.html` bằng trình duyệt máy tính, giữ `game.js` cùng thư mục. Dùng WASD hoặc phím mũi tên để di chuyển. Giữ chuột trái hoặc Space để phóng đóm, thả ra để gọi về. Bấm R để bắt đầu lại.

## Nghiệm thu

Đã chạy mã game với đầu vào mô phỏng ở 120 bước/giây. Trình duyệt tích hợp không khả dụng và công cụ điều khiển Chrome không được cấp quyền trong phiên này, nên chưa có lượt chơi trực tiếp để xác nhận hình ảnh và âm thanh thực tế.

| Mục | Kết quả | Cách kiểm tra |
| --- | --- | --- |
| Người mới hiểu cách điều khiển | Chưa xác nhận với người mới | Câu hướng dẫn đúng nguyên văn nằm dưới phòng chơi, vẫn hiện khi thắng hoặc thua. |
| Đổi vị trí để quét nhiều quái | Đạt trong mô phỏng | Ngay đầu đợt 1, giữ Space khoảng 0,6 giây, tiếp tục giữ và chạy sang trái khoảng 0,9 giây rồi thả. Lượt gọi trúng cả ba quái. |
| Phản hồi khi quét nhiều mục tiêu | Đạt ở mức tín hiệu, chưa nghe và nhìn trực tiếp | Ghi nhận lệnh vẽ “x2!” và các nốt bíp tăng từ 386,75 lên 427,36 Hz. Khi lượt gọi trúng mục tiêu thứ hai, game kích hoạt rung nhẹ và dừng 40 ms. |
| Bốn tình huống thả nút | Đạt trong mô phỏng sự kiện | Thả Space sau 5 bước khi mới có một đóm và nó vẫn đang bay đi. Thử riêng mất focus, ẩn tab và thả chuột qua trình xử lý ở cửa sổ. Mỗi lần đóm đổi sang bay về, nhập lại đàn và trạng thái giữ được xóa. |

Đã chạy một lượt tự động từ đợt 1 đến hết đợt 3, thắng với hai tim và dùng nút Chơi lại để trở về đợt 1. Trong lượt đứng yên, nhân vật mất hết tim, màn thua hiện và phím R khôi phục đủ ba tim.

## Cấu hình cuối

| Thành phần | Giá trị |
| --- | --- |
| Phòng | 960 × 640 px, tường dày 20 px, hai cột 74 × 88 px |
| Nhân vật | 170 px/s, 3 tim, bất tử 1 giây sau khi trúng |
| Đàn đóm | 6 con, bay vòng bán kính 28 px |
| Phóng và gọi | Mỗi 0,12 giây phóng một con, tốc độ 520 px/s, tầm 260 px, bay về 750 px/s |
| Sát thương | 1 máu khi bay đi, 2 máu khi bay về, tối đa một lần trên mỗi quái cho mỗi đóm ở mỗi chiều |
| Quái | 3 máu, 60 px/s, báo trước 1 giây. Số lượng theo đợt là 3, 6 và 8 |
| Ánh sáng | Bán kính 220 px, giảm 15 px mỗi đóm rời đàn, tối thiểu 130 px. Độ tối ngoài quầng là 55% |

Tọa độ xuất phát, vị trí cột, điểm xuất hiện từng quái và bán kính va chạm nằm trong `CONFIG` ở đầu `game.js`.

## Lỗi còn biết

Chưa ghi nhận lỗi gameplay trong các lượt mô phỏng. Việc thả chuột ngoài cửa sổ thật, chuyển tab thật và cảm nhận phản hồi nghe nhìn còn cần kiểm tra trực tiếp.

## Vòng 2

- Đóm gây 1 sát thương ở chiều đi (`CONFIG.damage`) và 2 ở chiều về (`CONFIG.returnDamage`).
- Khi giữ chuột trái hoặc Space, mỗi đóm đang bay đi hoặc đang chờ có một đường đứt đoạn mảnh nối về nhân vật. Đường vẽ dưới lớp đóm với alpha 0,25.
- Cập nhật hướng dẫn thành “Giữ chuột trái/Space phóng đóm. Thả ra: cả đàn bay xuyên quái về phía bạn.”
- Đổi phông của h1, h2 và chữ combo trên canvas sang Segoe UI, với sans-serif dự phòng.

## Mốc 2

Mở `index.html` để chơi. HUD hiển thị phòng và đợt. Phòng 1 có hai đợt quái đuổi (3 rồi 6 con). Phòng 2 có hai đợt hỗn hợp (3 đuổi + 1 bắn, rồi 4 đuổi + 2 bắn). Quái bắn có thân hình thoi, sáng lên trước khi bắn đạn dạng vòng rỗng có viền tối. Phòng 3 có Bướm Đêm, thanh máu ở đỉnh phòng, dải báo hướng lao và dấu choáng khi đụng tường hoặc cột.

Sau hai phòng đầu, đàn đóm nhập về, game dừng để chọn thẻ bằng chuột hoặc phím 1/2. Vào phòng kế tiếp hồi một tim, tối đa ba tim. Màn kết quả ghi thời gian chơi và combo gọi về cao nhất. Dùng R hoặc nút **Chơi lại (R)** để chơi từ đầu. Trong console, `window.debug.goRoom(2)` mở thẳng phòng 2 với ba tim và sáu đóm. Hàm nhận số nguyên từ 1 đến 3.

### CONFIG mới

| Mục | Giá trị |
| --- | --- |
| `rooms` | Tọa độ cột, đội hình và loại quái của từng đợt trong ba phòng 960 × 640 |
| `shooter` | 3 máu, 45 px/s, giữ khoảng cách 220 px, chu kỳ 2,4 giây gồm 0,6 giây báo trước. Đạn 150 px/s, bán kính 6 px |
| `boss` | 24 máu, bán kính 30 px, lượn 40 px/s trong 3 giây, báo lao 0,9 giây, lao 620 px/s, choáng 1,1 giây |
| `extraFlies`, `returnScale` | Mỗi lần chọn thêm 2 đóm hoặc nhân 1,8 kích thước vẽ và bán kính va chạm chiều về. Chọn hai lần lần lượt được 10 đóm hoặc hệ số 3,24 |

Quầng sáng tính theo tổng đàn hiện tại trừ số đóm đang bay vòng. Mỗi đóm rời đàn giảm 15 px, bán kính thấp nhất 130 px.

### Kết quả kiểm tra

Có thể chạy lại bằng `node kiem-tra-m2.cjs`. Mô phỏng chạy mã thật của game ở 120 bước/giây với canvas và sự kiện trình duyệt giả lập.

| Hạng mục | Kết quả |
| --- | --- |
| Chơi từ đầu đến cuối | Đạt. Mô phỏng di chuyển, phóng và gọi đàn qua đủ năm đợt, chọn nâng cấp đúng hai lần, thắng với ba tim. Nút chơi lại đặt lại phòng, thời gian và combo. |
| Nâng cấp | Đạt. Thử riêng hai lần cùng một thẻ, kiểm tra tổng đàn hoặc hệ số chiều về. Trong lúc chọn, thời gian đứng yên và thao tác phóng bị bỏ qua. Qua phòng hồi một tim. |
| Quái bắn | Đạt trong mô phỏng. Có khoảng báo trước, đạn trúng làm mất một tim. Kiểm tra đường đạn kết thúc ở cả cột và tường. |
| Bướm Đêm | Đạt trong mô phỏng riêng. Đi ngang trong lúc báo đòn để né, hướng lao giữ nguyên, trùm đụng vật cản rồi choáng, người chơi còn đủ tim. |
| Thua và chơi lại | Đạt. Đứng yên đến khi thua ở từng phòng, kiểm tra đúng số phòng trên màn thua. Phím R trả về phòng 1 với ba tim và sáu đóm. |
| Thả nút | Đạt. Thử khi mới phóng một con, nhiều con đang bay đi, mất focus, ẩn tab và thả chuột ngoài canvas qua sự kiện cửa sổ. Đàn quay về và nút giữ được xóa. |

### Giới hạn còn biết

Lượt tự động thắng sau **27 giây** do áp sát mục tiêu và phóng/gọi liên tục. Người chơi thành thạo có thể hạ trùm trước cú lao đầu tiên. Mục tiêu **3–5 phút** chưa được xác nhận với người chơi thật. Công cụ Chrome yêu cầu quyền ngoài phiên làm việc, nên độ dễ thấy của đạn, cảm giác né đòn và âm thanh còn cần chơi thử trực tiếp.

## Mốc 2 — vòng 2

Bướm Đêm có 30 máu. Khi lao trúng tường hoặc cột, trùm dội ngược 90 px và choáng 1,7 giây. Vòng tròn ở cuối dải báo hướng đánh dấu nơi cú lao kết thúc. Trong lúc choáng, trùm cụp cánh, có sao quay trên đầu và nhận 1 sát thương chiều đi, 2 chiều về. Ở các pha khác, đóm xuyên qua, phát tiếng keng trầm và vòng trắng tại chỗ chạm.

Đợt 3 phòng 1 có 8 quái đuổi từ bốn góc. Đợt 3 phòng 2 có 4 quái đuổi và 3 quái bắn. Lần đầu máu trùm giảm xuống 15 hoặc thấp hơn, bốn góc phòng 3 báo trước khi 4 quái đuổi xuất hiện. Trùm vẫn hoạt động trong lúc báo viện binh.

Dùng `window.debug.state()` để đọc `room, wave, bossHp, bossState`. Phòng và đợt đếm từ 1. Hai trường của trùm trả về `null` khi trùm vắng mặt.

Mô phỏng bằng `node kiem-tra-m2.cjs` đã kiểm tra thả nút, miễn nhiễm hai chiều, sát thương khi choáng, dội tường/cột và gọi viện binh một lần. Lượt tự động phóng/gọi và né đòn thắng sau **71 giây**, còn 2 tim, ngắn hơn mục tiêu 3–5 phút. Đòn đi vẫn gây 1 sát thương khi choáng nên gọi đàn có lợi nhưng chưa bắt buộc về mặt luật. Thời lượng người chơi thật, hình ảnh và âm thanh chờ Claude chơi thử.

## Mốc 2 — vòng 3

Sau đợt cuối ở phòng 1 và 2, màn chọn nâng cấp vẫn dừng trò chơi. Chọn xong hồi một tim (tối đa ba), song chắn cửa phải trượt lên, khe cửa nhấp nháy và mũi tên chỉ lối ra. Người chơi có thể ở lại phòng trống hoặc tự đi qua khe rộng 96 px. Phòng 1 chỉ có cửa phải, phòng 2 có hai cửa, phòng 3 chỉ có cửa trái.

Khi người chơi vượt mép phải, camera trượt ngang 0,45 giây và đàn đóm tập hợp quanh nhân vật. Khi trượt xong, nhân vật đứng ngay bên trong cửa trái, cửa sau đóng và đợt quái đầu mới bắt đầu báo trước. Vị trí xuất hiện của quái, kể cả viện binh, cách lối vào ít nhất 200 px. Bướm Đêm có 60 máu và gọi viện binh ở ngưỡng 30 máu.

`debug.goRoom(n)` đưa thẳng nhân vật đến giữa mép trái phía trong phòng n. `debug.state()` có thêm `doorOpen` để biết cửa ra đang mở hay đóng.

Mô phỏng Node đã kiểm tra hai lựa chọn nâng cấp, thả nút và mất focus, cửa chặn ngoài khe, khóa điều khiển lúc trượt, gom đóm, thời điểm bắt đầu báo trước và khoảng cách xuất hiện quái. Lượt tự động đi qua cả hai cửa và thắng sau 109 giây, còn một tim. Hình ảnh và cảm giác chuyển phòng chờ Claude chơi thử trên trình duyệt.

## Mốc 2 — vòng 4

Dọn xong phòng 1 hoặc 2 sẽ mở lối ra ngay và hồi một tim, tối đa ba tim. Hai bệ nằm cách nhau 160 px, lệch xuống 48 px so với đường thẳng tới cửa. Bước vào một bệ để nhận nâng cấp, nghe tiếng chime và thấy tên nâng cấp nổi lên trong một giây. Bệ kia mờ đi trong 0,45 giây. Có thể đi qua cửa và bỏ lại cả hai. `debug.state().pickups` đếm số bệ còn có thể nhận.

Camera và nhân vật cùng trượt theo smoothstep trong 0,6 giây. Đàn đóm gom về và tiếp tục bay vòng. Nhân vật tới vị trí x = 60 px trong phòng mới rồi đi tiếp nếu phím di chuyển còn được giữ. Canvas bóng tối phủ toàn bộ khung nhìn, kể cả khi hai phòng cùng xuất hiện. Nhân vật và từng con đóm ngoài quỹ đạo khoét vùng sáng mềm trên lớp tối 0,85. Vùng sáng riêng của đóm có bán kính 75 px. Mắt, tín hiệu chiến đấu, hiệu ứng trúng đòn và chỉ dẫn cửa, bệ được vẽ sau bóng tối.

AudioContext được tạo khi tải trang và được đánh thức ở lần nhập liệu đầu. Khi chơi thử, nhấn Space lần đầu sau khi tải lại trang và xem dòng “Space đầu · khung dài nhất (ms)” trong console. Phép đo dùng khoảng cách thực giữa các khung hình trong cửa sổ 250 ms kể từ lần nhấn và đánh dấu VƯỢT nếu có khung dài hơn 50 ms.

Đã chạy mô phỏng Node với các kiểm tra thả nút, nhận nâng cấp, giữ phím qua cửa, số vùng sáng theo trạng thái đóm, độ liên tục của vùng sáng khi tới phòng mới và cơ chế trùm. Lượt tự động thắng sau 90 giây mô phỏng, còn hai tim. Thời gian khung hình thực, hình ảnh và âm thanh chờ Claude kiểm tra trên trình duyệt.

## Mốc 2 — vòng 5

Quái bỏ qua góc cách dưới 1,5 px. Khi người chơi áp sát cột, quái đi vòng tới điểm gần người chơi nhất mà tâm quái có thể đứng. Bệ xuất hiện dưới chân chỉ nhận được sau khi rời vùng nhặt rồi quay lại. Trùm vẫn gọi bốn quái, chuyển điểm xuất hiện cách người chơi dưới 200 px sang phía đối diện.

Giữ Space hoặc chuột qua cửa sẽ phóng tiếp khi sang phòng. Thả nút, thả chuột ngoài canvas, mất focus hoặc ẩn tab đều hủy giữ. Trong lúc trượt, R chơi lại ngay và Space chặn cuộn trang. Đã gỡ phép đo khung hình và giữ window.debug.

Lần tải trang hiện hướng dẫn trên phòng 1. Phím hoặc cú nhấp đầu tiên đánh thức âm thanh trước khi bắt đầu báo quái, không phóng đóm. Chơi lại bằng R vào thẳng phòng 1.

Mô phỏng Node kiểm tra tìm đường sát cột, bệ dưới chân, đầu vào khi trượt, khoảng cách tiếp viện và lượt chơi từ đầu đến thắng (103 giây mô phỏng, còn ba tim). Chưa đo độ khựng hoặc nghe âm thanh trên trình duyệt.

## Mốc 2 — vòng 6

Quái đuổi, quái bắn và trùm hiện rõ thân trong bán kính 180 px quanh người chơi. Viền cột đá và đạn quái được vẽ trên lớp tối. Đạn có lõi trắng, viền cam hồng và đuôi mờ phía sau. Khi giữ nút phóng, đường đứt đoạn từ mỗi đóm về người chơi sáng lên nếu cắt qua quái, và mỗi quái trên đường đó có một vòng khóa mảnh.

CONFIG mới gồm `dangerRadius` (180 px), `pillarOutline` và `pillarLineWidth` (viền cột), `shotStyle` (màu, viền và đuôi đạn), `aimGuide` (màu đường ngắm, khoảng hở và độ dày vòng khóa), `audioWarmup` (gain 0.0001 trong 0.05 giây). Sau khi đánh thức âm thanh, `begin()` phát oscillator với các thông số này trước khi vào chơi.

Đã chạy `node kiem-tra-m2.cjs`: thắng sau 103 giây mô phỏng, còn 3 tim. Kiểm tra bổ sung bằng canvas và âm thanh giả lập đạt ở ranh giới 180/181 px, viền cột, vòng khóa và thông số oscillator. Chưa đánh giá độ tương phản bằng mắt, nghe âm thanh hoặc đo lại mức khựng 154 ms ở phát đầu trên trình duyệt mới.

## Tách file

- `js/config.js` — Cấu hình trò chơi và các hàm tiện ích dùng chung.
- `js/state.js` — Trạng thái dùng chung, canvas và lớp mặt nạ ánh sáng.
- `js/audio.js` — Khởi động âm thanh khi vào chơi và phát hiệu ứng.
- `js/flow.js` — Quản lý phòng, đợt quái, phần thưởng và kết quả lượt chơi.
- `js/swarm.js` — Điều khiển đàn đóm, ngắm mục tiêu và tính đường bay.
- `js/enemies.js` — Di chuyển, tìm đường, xử lý va chạm và đòn đánh của quái, trùm.
- `js/input.js` — Xử lý bàn phím, chuột và cung cấp công cụ kiểm tra trạng thái.
- `js/render.js` — Vẽ phòng, nhân vật, đạn, vòng khóa, ánh sáng và viền cột.
- `js/main.js` — Cập nhật mô phỏng và khởi chạy vòng lặp khung hình.

## Mốc 2 — vòng 7

Hang dùng 13 PNG cho sàn, tường, cột, cảnh vật, người chơi và quái. Mỗi phòng có bố cục trang trí cố định, giọt nước cạnh vũng và ánh nấm xanh nhạt chỉ soi nền hang. Viền tường, cửa và cột hiện trên lớp tối. Sprite giữ các dấu hiệu báo đòn, nhấp nháy bất tử và chớp trắng một khung khi trúng đòn.

Đã sửa vào chơi khi âm thanh còn chờ, di chuyển khi giữ phím qua lần bắt đầu hoặc chơi lại, nhận lại phím lặp sau mất focus, giới hạn đóm bay ra ở mép trong tường và gọi đàn về khi thả chuột trái trong lúc giữ nút khác.

Các thông số mới nằm trong `CONFIG.pixel`, gồm kích thước ô và sprite, tỷ lệ sàn B/C, độ sáng báo đòn, viền và bóng cột, số vật trang trí mỗi loại, màu và bán kính ánh nấm cùng kích thước, quãng rơi và nhịp giọt nước.

Đã chạy `node --check` cho 10 tệp game và tệp kiểm tra. `node kiem-tra-m2.cjs` kiểm tra bốn lỗi hành vi, đường vẽ khi ảnh chưa tải và số cụm trang trí. Lượt mô phỏng thắng sau 103 giây, còn 3 tim. Chrome headless gặp lỗi tiến trình GPU, nên chưa xác nhận hình ảnh khi mở bằng file://, nghe âm thanh hoặc đo thời gian khung hình trên trình duyệt thật.

## Phòng mẫu hầm sau mưa

### Chơi thử

Mở `index.html` bằng Chrome, chạy `window.debug.demo()` trong Console rồi đưa tiêu điểm về trang. Mỗi lần gọi sẽ đặt lại phòng 1, sáu đóm và ba quái đuổi. Tọa độ tính từ góc trên trái.

| Thành phần | Vị trí (px) |
|---|---|
| Người chơi | (318, 200), bên trái trụ |
| Trụ gần đường quét | (355, 157), rộng 74, cao 88 |
| Vũng nước giữa đường về | Tâm (470, 169), bán trục 54 × 23 |
| Ba quái đứng yên trong 2 giây đầu của cảnh | (607, 202), (615, 194), (621, 186) |
| Đàn sau khi phóng | Khoảng x = 554–606, y = 199–204 |

Để lặp lại cú quét ×3, bắt đầu giữ **Space** ngay khi vào demo. Sau 1 giây, vẫn giữ Space, nhấn **W** khoảng 0,35 giây rồi **D** khoảng 0,33 giây. Dừng ở khoảng (375, 141), tiếp tục giữ Space thêm 0,9 giây cho quái tiến vào đường quét rồi thả. Đàn lướt qua mặt nước, sát mép trên của trụ, trước khi về tới người chơi. Thời gian đứng yên của quái tính từ lúc gọi demo.

### Hình ảnh và cấu hình

- Phòng 1 dùng nền đá giảm sáng 18%, hạt nhám, rêu chân tường và trụ, rãnh nước theo ô sàn phóng ba lần và các vũng có mép không đều. Mỗi đóm ngoài quỹ đạo chiếu quầng vàng xanh lên sàn. Mặt nước nhận thêm ánh sáng và phản chiếu các đoạn đường về.
- Đường về cong theo chỉ số đóm. Bước di chuyển vẫn theo tốc độ 750 px/s và phép thử va chạm dùng đoạn giữa hai vị trí thật. Khi trên ba đóm đang trở về, người chơi có viền 1 px. Các tín hiệu đòn đánh và vòng khóa nằm trên lớp sáng.
- Trụ có mặt nam cao 10 px và bóng theo từng nguồn. Mặt nạ giảm phần ánh sáng bị trụ che trước khi ghép các nguồn, để một đóm khác vẫn có thể soi phía sau trụ. Dải báo lao dùng chung cho trùm có lõi cam, viền 2 px, ba mũi tên, thanh nạp theo bộ đếm 0,9 giây và viền theo dáng cánh.
- Chỉnh trong `C.realism` ở `js/config.js`. `enabled` bật/tắt phòng mẫu. Nhóm `stoneDim`, `seam`, `joints`, `grainCount`, `mossStep`, `water` và `pool…` điều khiển địa hình. `glow`, `alpha` (0,12), `wetGain` (1,8), `edge…`, `face…` và `shadow` điều khiển ánh sáng và trụ. `history` (8), `trailLength` (24 px), `trailWidth` (2 px), `reflectionY` (3 px) và `fade` (0,25 giây) điều khiển phản chiếu. `arcMin/arcMax` đặt biên độ 6–14 px. `outlineThreshold`, `outline`, `demo` và `dash` lần lượt điều khiển ngưỡng viền, độ dày viền, bố trí demo và báo lao.
- `js/lighting.js` nạp trước `render.js`. Bản đồ ướt 960 × 640 được dựng một lần. Nền tĩnh chỉ dựng lại khi số sprite đã tải thay đổi. Quầng gradient và bóng dáng sprite được lưu sẵn. Các canvas ghép sáng dùng lại qua từng khung và mỗi nguồn chỉ xử lý vùng bằng đường kính của nó.

### Kết quả kiểm tra

- `node --check` qua cho 11 tệp trong `js/` và `kiem-tra-m2.cjs`. `node kiem-tra-m2.cjs` thắng sau **97 giây, còn 2 tim**. Cùng chuỗi điều khiển, tắt phòng mẫu cho kết quả gốc **103 giây, còn 3 tim**. Kiểm thử riêng xác nhận tốc độ, điểm về, sát thương đúng một lần lên mục tiêu giữa đường và hai trường hợp sát mép khi đổi từ đường thẳng sang đường cong. Chuỗi phím demo đạt ×3.
- Đã mở trực tiếp qua `file://` trong Chrome headless, tải đủ 13 sprite và xem khung gọi đàn cùng khung báo lao của trùm. Ở Canvas 960 × 640, đo 180 khung sau 20 khung làm nóng, mỗi khung có tám đóm đang bay về, hai bước mô phỏng và một lần vẽ. Thời gian xử lý trung vị **3,7 ms**, phân vị 95 **5,1 ms**, lớn nhất **7,1 ms**. Khoảng cách giữa hai callback hiển thị khoảng 16,7 ms ở 60 Hz.
- Chưa đo trên thiết bị khác hoặc chơi thử trực tiếp bằng tay để đánh giá cảm giác điều khiển và độ dễ đọc trong cả ván.

## Chỉnh phòng mẫu

- Canvas 960 × 640 giữ tỉ lệ 3:2, nền thừa màu đen. HUD cao 25 px. Hướng dẫn hiện 8 giây rồi mờ trong 1 giây. Phím F và nút góc phải bật/tắt toàn màn hình. Chuột chỉ dùng trạng thái nhấn và thả.
- Cả ba phòng có đá ướt, rêu, bố cục vũng theo phòng, phản chiếu, tám giọt nước và bóng chấm trên lưới 3 px. Vệt đóm tích trên canvas, giảm dần trong khoảng 1,5 giây và chỉ hiện trên vùng ướt. Nền đá phòng 1 sáng thêm 12%.
- Lớp sáng màu của đàn có trần 0,7. Người chơi có viền thường trực và ánh sáng tối thiểu. Đóm trên quỹ đạo hiển thị lệch pha. Đường nối mờ 60% trên trụ. Trùm có viền cánh, khoảng cách với thanh máu, chữ Choáng dưới chân và quầng cam dưới dải báo lao.
- Thông số mới nằm trong `C.realism`. Ánh sáng dùng `ambientBoost`, `lightCap`, `gleam`, `ditherGrid`. Nước dùng `residueLife`, `residueAlpha`, `dropCount`, `dropHeight`. Nhân vật và tín hiệu dùng `playerOutline`, `wingAlpha`, `bossTop`, `stunY`, `dashGlow`, `guideOnStone` và nhóm `orbit…`. Hướng dẫn dùng `hintSeconds` và `hintFade`.
- `node --check` đạt cho 11 tệp JS và bài kiểm thử. `node kiem-tra-m2.cjs` thắng sau **104 giây, còn 2 tim** (trước chỉnh là 97 giây, 2 tim). Chrome headless mở trực tiếp qua file://, tải đủ 13 sprite, bật và thoát toàn màn hình. Canvas hiển thị 1080 × 720 ở cửa sổ 1280 × 720 và 1620 × 1080 ở cửa sổ 1920 × 1080.
- Đo tại 1920 × 1080 với tám đóm đang về, hai bước mô phỏng và một lần vẽ mỗi khung, bỏ 20 khung đầu rồi lấy 120 mẫu. P95 thời gian xử lý của phòng 1–3 lần lượt **1,1 / 1,5 / 1,4 ms**. P95 khoảng cách giữa hai callback hiển thị là **13,4 / 20,2 / 26,8 ms**. Phòng 2 và 3 còn vượt mục tiêu 16 ms theo nhịp hiển thị. Phép đo phụ có đọc pixel đồng bộ cho P95 từ 67 đến 79 ms.
- Chưa chơi bằng tay để đánh giá độ dễ đọc lúc đàn chồng lên trùm hoặc đo trên máy khác.

## Cầu giữa các đảo

- Từ cách cửa 60 px, nhân vật cần khoảng 0,35 giây mô phỏng để tới mép đảo và 0,6 giây để trượt xong. Lúc đó `room` mới tăng. Mỗi khung chỉ cập nhật tối đa 0,06 giây. Với cùng 1,6 giây giữ D, khi mô phỏng nhịp gọi `frame` ở 60 FPS nhân vật đã vào phòng 2, còn ở 8 FPS vẫn đang trượt từ phòng 1. Bệ nâng cấp không chặn cửa.
- Giữ nguyên gameplay. Bổ sung bài kiểm tra đi liền 0 → 1 → 2 → 3, dọn từng đợt quái, giữ D từ cách cửa 60 px và chờ đổi phòng trong tối đa 240 bước. Cả ba lần đều tăng đúng một phòng và giữ nguyên HP cùng số đóm tính từ lúc cửa mở.
- `node kiem-tra-m2.cjs` đạt. `node --check` đạt cho cả 14 tệp JS và tệp kiểm thử CJS.

## Rương thưởng

- Mỗi đảo có hai rương. Tọa độ (x, y) theo phòng: 0 — (315, 225), (745, 405); 1 — (290, 420), (755, 215); 2 — (405, 225), (765, 410). Hang trùm không có rương.
- `C.chests` lưu vị trí, `C.chest` đặt bán kính 16 px, thưởng 10 xu và hồi 1 tim nếu thiếu. `chests` là danh sách của phòng hiện tại, `roomChests` giữ trạng thái từng phòng và `coins` đếm xu trong lượt. Bản 2D vẽ nắp rương và hiển thị tổng xu sau số đóm.
- `node kiem-tra-m2.cjs` đạt: chạm đúng mép mở rương một lần, nhận đúng xu, hồi tối đa số tim cho phép, giữ trạng thái khi quay lại phòng và đặt lại khi bắt đầu lượt mới, nhấn R hoặc bấm Chơi lại. `node --check` đạt cho cả 15 tệp JS/CJS.
