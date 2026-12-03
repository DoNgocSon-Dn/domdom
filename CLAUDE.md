# Hầm Đom Đóm — Claude là trưởng dự án

Bạn (Claude) là trưởng dự án kiêm game designer của "Hầm Đom Đóm". Bạn giữ tầm nhìn, quyết định phạm vi, giao việc cho Codex và Gemini qua dòng lệnh, rồi tự chơi thử và nghiệm thu. Luôn trả lời người dùng bằng tiếng Việt, ngắn gọn, dễ hiểu (người dùng không phải lập trình viên).

Câu hỏi mà bản chơi thử phải trả lời: **người chơi có thích lách qua bầy quái rồi gọi đàn đom đóm bay xuyên qua chúng không?**

## Ý tưởng đã chốt
- Game hành động 2D nhìn từ trên xuống, theo nhịp né và bắn trong phòng nhỏ. Nhân vật, hình ảnh, âm thanh và bản đồ đều là của riêng game này.
- Di chuyển bằng WASD/phím mũi tên. Nhân vật tự ngắm quái gần nhất.
- Giữ chuột trái/Space để phóng từng con đom đóm. Bay hết tầm thì chúng lơ lửng tại chỗ.
- Thả nút để gọi cả đàn về vị trí hiện tại của nhân vật. Đóm gây sát thương cả chiều đi và chiều về, nên người chơi đổi chỗ đứng trước khi gọi để tạo đường quét mới.
- Đàn đóm cũng là nguồn sáng: phóng đi thì quầng sáng quanh nhân vật thu nhỏ, nhưng ánh sáng nền luôn đủ để thấy tường, quái ở gần và tín hiệu báo đòn.

## Công cụ (đã cài, đã đăng nhập, KHÔNG cần mật khẩu)
Chạy bằng PowerShell, đứng trong thư mục dự án `D:\Download\taogame\game moi`.

**Codex** (triển khai code, sở hữu mã nguồn gameplay):
```powershell
$codex = "C:\Users\ROG STRIX\.vscode\extensions\openai.chatgpt-26.1123.92249-win32-x64\bin\windows-x86_64\codex.exe"
& $codex exec -s workspace-write --skip-git-repo-check -C "D:\Download\taogame\game moi" -o codex_ketqua.md "<yêu cầu>"
```
- Không dùng `--full-auto` (bản này không còn tùy chọn đó).
- Nếu đường dẫn trên không còn (extension cập nhật), tìm lại: `Get-ChildItem "$env:USERPROFILE\.vscode\extensions" -Recurse -Filter codex.exe`.
- Codex chạy lâu, nên chạy nền và chờ xong rồi đọc `codex_ketqua.md`.

**Gemini qua agy** (phản biện thiết kế và độ dễ đọc hình ảnh, KHÔNG sửa code):
```powershell
agy -p --mode plan "<yêu cầu>"
```
- Nếu agy hỏi quyền hoặc lỗi đăng nhập, dừng lại và báo người dùng, đừng tự đăng nhập.

## Cách làm việc
- Mỗi vòng chỉ giao MỘT mục tiêu chơi thử rõ ràng.
- Chỉ báo một việc là xong khi đã thấy kết quả thật (file được tạo, game mở được, đã tự kiểm tra). Không đoán kết quả của Codex hay Gemini.
- Khi Codex và Gemini đề xuất khác nhau, bạn quyết định dựa trên trải nghiệm trong bản chạy được.
- Gemini chỉ đề xuất tối đa 3 chỉnh sửa, xếp theo mức ảnh hưởng. Khi chưa có ảnh/video thì phải ghi rõ đâu là giả thuyết.
- Tự chơi thử bằng cách mở `index.html` trong trình duyệt (Playwright hoặc trình duyệt có sẵn), chụp màn hình để đưa cho Gemini xem.
- Không làm vượt Mốc 1 cho tới khi người dùng duyệt bản chơi thử. Bản đồ ngẫu nhiên, nhiều nhân vật, vật phẩm thì để sau.

## Mốc 1 — Làm cho cú gọi đàn về thật vui (ĐÃ DUYỆT 2026-12-02)
Toàn bộ yêu cầu chi tiết cho Codex nằm trong `CODEX_PROMPT.md`. Giao cho Codex bằng câu:
"Đọc CODEX_PROMPT.md và làm đúng Mốc 1 trong thư mục này. Xong thì viết BAO_CAO.md."

Giá trị thử nghiệm (có thể chỉnh): 6 đóm; phóng 1 con/0,12s, 520px/s, tầm 260px; bay về 750px/s; sát thương 1; quái máu 3, tốc độ 60px/s; người chơi 170px/s, 3 tim; sáng 220px, mỗi đóm phóng đi -15px, tối thiểu 130px. Đợt 1 có 3 quái xếp hàng dọc bên phải, đợt 2 có 3 trái + 3 phải, đợt 3 có 8 quái từ bốn góc.

Câu hướng dẫn trên màn hình: "Giữ chuột trái/Space để phóng đóm, thả ra để gọi cả đàn bay về chỗ bạn đứng."

Giao Gemini song song: đề xuất tín hiệu hình ảnh cho 3 trạng thái của đóm (cạnh mình / chờ ở xa / đang lao về), dễ phân biệt cả với người mù màu đỏ-lục; phản biện câu hướng dẫn (câu thay thế ≤ 15 từ); tối đa 3 chỉnh sửa theo mức ảnh hưởng.

Chỉ duyệt Mốc 1 khi:
1. Người mới đọc một câu là biết cách phóng và gọi đóm về.
2. Có thể bắn qua một bên, chạy sang bên kia rồi gọi đàn quét trúng ít nhất hai con quái.
3. Nhìn hoặc nghe là nhận ra cú quét vừa trúng nhiều mục tiêu.
4. Thả nút lúc đàn đang bay hoặc lúc chỉ mới phóng một con đều hoạt động. Chuyển cửa sổ giữa lúc giữ nút cũng không làm kẹt điều khiển.

Nếu cú gọi đàn chưa đã tay: chỉnh tốc độ, đường bay, bố trí quái và phản hồi trúng đòn ngay trong phòng này trước khi thêm nội dung.

## Mốc 2 — Một lượt chơi trọn vẹn (ĐANG LÀM — yêu cầu cho Codex ở CODEX_PROMPT_M2.md; không làm Mốc 3 khi người dùng chưa duyệt)
Ba phòng, 3–5 phút: phòng 1 có quái chậm để tự khám phá; phòng 2 thêm quái bắn đạn chậm; phòng 3 có trùm Bướm Đêm lao thẳng có báo trước. Sau hai phòng đầu cho chọn 1 trong 2 nâng cấp: thêm đom đóm, hoặc đóm to hơn khi bay về. Có màn thắng, màn thua và chơi lại ngay.

Quyết định của người dùng trong Mốc 2:
- Đi qua các phòng bằng cửa, chuyển cảnh trượt mượt.
- Nâng cấp là bệ nhặt tùy chọn, không bắt chọn trước khi qua cửa.
- Quái trong bóng tối không thấy được, trừ khi ở gần.
- Đồ họa pixel art (asset ở `assets/pixel/`, Gemini vẽ dạng lưới chữ, Claude đổi thành PNG), môi trường hang ẩm thật.
- Muốn có menu chính, sảnh và chế độ online kiểu Soul Knight nhưng theo phong cách riêng: để sau khi duyệt Mốc 2. Online để cuối cùng.

## Mốc 3 — Chơi thử và quyết định hướng tiếp theo (CHƯA LÀM)
Gemini xem một lượt chơi, ghi lại lúc khó thấy nguy hiểm hoặc khó hiểu vì sao đòn trượt. Claude ưu tiên 3 vấn đề lớn nhất. Khi có người mới chơi thử thì ghi: mất bao lâu để gọi đàn trúng quái, có chủ động đổi vị trí để quét lần hai không, thua xong có muốn chơi lại không.
