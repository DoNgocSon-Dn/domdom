# Kiểm tra đi qua cầu giữa các đảo (giao cho Codex)

Bối cảnh: phòng 0, 1, 2 giờ là các đảo (bản 3D, js/three-view.js), phòng 3 là hang trùm. Mô phỏng gameplay nằm ở js/flow.js, js/input.js, js/main.js... Khi dọn xong quái thì cửa ở mép phải (midY) mở, bước qua thì trượt sang phòng kế.

Vấn đề: một bài chạy thử bằng trình duyệt: dọn quái phòng 1, đặt p.x=C.width-60, p.y=midY, giữ phím D 1,6 giây -> có lần sang phòng 2, có lần vẫn ở phòng 1 (cùng mã nguồn).

Việc cần làm:
1. Tìm nguyên nhân (đọc code cửa/trượt phòng, bệ nâng cấp, nhặt bệ, doorOpen...). KHÔNG đổi số trong CONFIG, KHÔNG sửa js/three-view.js.
2. Nếu là lỗi gameplay thật thì sửa tối thiểu. Nếu chỉ do thời gian của bài thử thì ghi rõ.
3. Thêm vào kiem-tra-m2.cjs một bài kiểm tra đi liền 0 -> 1 -> 2 -> 3 bằng cách dọn quái rồi giữ phím D tới cửa, khẳng định room tăng đúng và p.hp, số đóm giữ nguyên.
4. `node kiem-tra-m2.cjs` phải qua; `node --check` mọi file js.

Bàn giao: viết ngắn vào BAO_CAO.md mục "Cầu giữa các đảo": nguyên nhân, đã sửa gì, kết quả kiểm tra.
