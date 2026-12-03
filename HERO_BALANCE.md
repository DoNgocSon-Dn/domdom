# Cân bằng anh hùng

Giữ nguyên chỉ số của 4 anh hùng đầu. Sáu anh hùng mới đã được chỉnh để bot kiểm tra thắng cả 4 hệ.

| id | Tim | Tốc | Đóm | Lướt / hồi | Q: mana / hồi | Ghi chú |
|---|---|---|---|---|---|---|
| den | 3 | 170 | 6 | 120 / 0,9 | 25 / 8 | |
| suong | 4 | 150 | 8 | 120 / 1,2 | 40 / 9 | |
| gio | 2 | 200 | 5 | 150 / 0,6 | 30 / 6 | |
| lua | 5 | 140 | 6 | 100 / 1,1 | 35 / 10 | |
| kysu | 6 | 130 | 7 | 90 / 1,3 | 40 / 12 | Chậm nhất, bền nhất |
| ninja | 3 | 210 | 5 | 160 / 0,5 | 30 / 9 | Đề xuất ban đầu là 2 tim, tăng lên 3 vì bot thua ở Đầm Nấm |
| cung | 3 | 175 | 6 | 120 / 0,9 | 35 / 8 | Tầm bắn ×1,15 (đề xuất ban đầu ×1,3, bot thua ở Tuyết) |
| hon | 3 | 165 | 6 | 120 / 0,9 | 45 / 14 | Đề xuất ban đầu 160 tốc và 5 đóm, bot thua ở Đầm Nấm |
| kim | 3 | 165 | 6 | 120 / 0,9 | 40 / 11 | |
| nguyet | 4 | 175 | 6 | 120 / 0,9 | 45 / 13 | Cứ 5 đòn trúng hồi 1 tim |

**Kiểm tra:** `node kiem-tra-m2.cjs` cho bot chơi 10 anh hùng × 4 hệ.
- Bot dùng Q với 6 anh hùng mới.
- Bot không dùng Q với 4 anh hùng gốc, vì chúng đã được cân bằng theo cách đó.
