# Các agent

- **Claude** (trưởng dự án):
  - Kiểm tra mã nguồn và lập kiến trúc.
  - Giữ hợp đồng dữ liệu (CONTRACTS.md).
  - Giao việc, review, ghép phần hình, chạy test và chơi thử.
  - Báo cáo người dùng bằng tiếng Việt.
- **Codex** (code gameplay):
  - Chạy bằng `codex exec -s workspace-write --skip-git-repo-check -C <dự án> -o codex_ketqua.md "<yêu cầu>" < /dev/null`.
  - Chỉ sửa các file được giao trong TASKS.md.
- **AGY / Gemini** (asset và thiết kế hình):
  - Chạy bằng `agy --mode plan -p "<yêu cầu>"`.
  - Không sửa file. Kết quả in ra stdout và được chuyển vào `assets/pixel/v3/nguon_*.txt`.
  - Chế độ chạy nền không cho phép ghi file.
- **Hai việc chạy song song** chỉ được sửa các file khác nhau.
- **Không được báo xong** khi chưa có file thật và chưa có kết quả kiểm tra.
