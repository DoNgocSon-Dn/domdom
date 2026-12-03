# Tách game.js thành nhiều file (giao cho Codex)

Mục tiêu: dễ đọc, dễ sửa. **Hành vi game giữ nguyên 100%.** Không thêm tính năng, không đổi số trong CONFIG, không đổi tên hàm.

## Cách tách
Vẫn JavaScript thuần, KHÔNG module/bundler: dùng nhiều thẻ `<script src>` theo thứ tự trong index.html, để mở trực tiếp file index.html (file://) vẫn chơi được. Các biến dùng chung vẫn là biến toàn cục như hiện nay.

Thư mục `js/`, theo thứ tự nạp:
1. `js/config.js`: CONFIG cùng các hằng số và tiện ích nhỏ (C, el, clamp, dist, tau, ease, names, entryX, midY).
2. `js/state.js`: các biến trạng thái `let` dùng chung, canvas/g/mask/shadow.
3. `js/audio.js`: audio, begin, beep.
4. `js/flow.js`: addFlies, start, enterRoom, nextWave, spawn, showCover, onPickup, collectPickup, finish.
5. `js/swarm.js`: orbit, shoot, recall, flyStep, aim, flightLength, advance.
6. `js/enemies.js`: buildPaths, clearPath, waypoint, enemyStep, bossStep, hurt, move.
7. `js/input.js`: press, release, clearInput, movement và toàn bộ addEventListener, window.debug.
8. `js/render.js`: rect, circle, ring, poly, stone, drawDoor, doorGlow, floor, enemyBody, hole, darkness, outlinePillars, drawPickup, render.
9. `js/main.js`: step, frame và dòng khởi động cuối cùng.

Nếu hàm nào đã nằm ở file khác hợp lý hơn thì cứ đặt ở đó, nhưng giữ đúng thứ tự phụ thuộc lúc nạp. Mỗi file mở đầu bằng 1 dòng chú thích nói file đó lo việc gì. Trong hàm có dòng nào quá dài (nhiều lệnh nối bằng `;`) thì xuống dòng cho dễ đọc, nhưng không đổi logic.

Xóa game.js sau khi tách. Sửa `kiem-tra-m2.cjs` cho nạp các file mới theo đúng thứ tự trên.

## Kiểm tra
- `node kiem-tra-m2.cjs` vẫn qua hết, với cùng kết quả mô phỏng như trước khi tách.
- `node --check` từng file không lỗi.

## Bàn giao
Thêm mục "Tách file" ngắn trong BAO_CAO.md: danh sách file kèm 1 dòng mô tả mỗi file.
