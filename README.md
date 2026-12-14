# StudyBlog — Trang Blog Học Tập Siêu Nhẹ

Blog học tập cá nhân kiến trúc tĩnh (Vanilla HTML/CSS/JS + Node auto-scan manifest), không phụ thuộc framework hay backend.

## Tính năng chính
- **Điều hướng 3 cấp rõ ràng**:
  - Tab **Môn học** trên cùng (thư mục cấp 1 trong `content/`).
  - Sidebar **Chương** bên trái (thư mục cấp 2).
  - Thanh **Tab con bài học** ngay đầu trang bài đọc (file `.html` hoặc `<tên-bài>/index.html`).
- **Soạn bài HTML đơn giản & đa biểu đồ**:
  - **draw.io XML** (file `.drawio` ngoài hoặc `<script type="application/drawio-xml">` nhúng trực tiếp).
  - **SVG XML thuần** (`<svg>...</svg>`).
  - **Mermaid** (`<pre class="mermaid">`).
  - **Ảnh** kèm đường dẫn tương đối (`./anh.png`), **Highlight code**, và **KaTeX** (chỉ lazy-load khi bài có dùng).
  - Bấm vào ảnh hoặc biểu đồ để phóng to (Lightbox + Zoom/Pan).
- **Đồng hồ Pomodoro đầy đủ**:
  - Preset `30/5`, `60/10`, và `Custom` tự nhập phút Học/Nghỉ.
  - Tự động chuyển vòng Học ↔ Nghỉ, đếm ngược trên tiêu đề tab trình duyệt, chuông báo Web Audio (tự giảm nhạc nền khi reo).
  - Thống kê thời gian học theo từng Môn lưu ở `localStorage`.
- **Trình phát nhạc nền nhanh & liên tục**:
  - Đọc tự động từ `music/<chủ-đề>/` (`lofi`, `jazz`, `yeu-thich`, và mọi thư mục mới bạn tạo thêm).
  - Phát streaming lazy (`preload="none"` + HTTP Range), chọn bài hoặc Random/Shuffle, nút tim ♥ lưu vào Nhạc yêu thích.
  - Có sẵn âm thanh tập trung 0 KB (Mưa nhẹ / Nhiễu nâu) dùng ngay cả khi chưa copy file nhạc vào.
  - Chuyển bài/chương/môn không tải lại trang nên Pomodoro & nhạc chạy liên tục.

## Bắt đầu nhanh

```bash
# 1. Chạy local dev server (tự quét thư mục + hỗ trợ tua nhạc Range streaming + live-reload)
npm run dev
```

Mở trình duyệt tại `http://localhost:4173`.

## Thêm bài học mới
Tạo file `.html` theo cấu trúc:
```text
content/
  01 - Tên Môn Học/
    01 - Tên Chương/
      01 - Tên Bài Học.html
```
- Hỗ trợ cả tên có dấu kèm prefix số (`01 - Giải Tích.html`) hoặc slug không dấu (`01-giai-tich.html`, tự đọc `<h1>` hoặc `<title>`).
- Có thể thêm `_meta.json` trong thư mục Môn học hoặc Chương với `{ "title": "...", "icon": "...", "order": 1, "description": "..." }`.

## Thêm và tối ưu nhạc nền
1. Thả file `.mp3`, `.opus`, `.m4a`, `.ogg`, `.wav` vào `music/lofi/`, `music/jazz/`, `music/yeu-thich/` hoặc tạo thư mục chủ đề mới trong `music/`.
2. Nếu file nhạc quá nặng (> 5MB hoặc `.wav`/`.flac`), có thể dùng `ffmpeg` để nén nhẹ:
```bash
npm run optimize-music
npm run optimize-music -- --apply --format=opus
```

## Kiểm thử & Deploy tĩnh
```bash
# Cập nhật manifest thủ công trước khi commit/deploy
npm run scan

# Chạy unit & server tests
npm test
```
Toàn bộ thư mục dự án là static site thuần: bạn có thể deploy thẳng lên **GitHub Pages**, **Cloudflare Pages**, hoặc **Netlify** (chạy lệnh build `npm run scan` và publish thư mục gốc `.`).
