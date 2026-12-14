# AGENTS.md — Hướng dẫn AI Agent cho StudyBlog

Tài liệu này hướng dẫn AI coding agent cách **sửa mã nguồn** và **thêm/cập nhật bài học** trong dự án **StudyBlog** một cách an toàn, nhất quán và đúng kiến trúc.

---

## 1. Kiến trúc & Nguyên tắc cốt lõi (Bắt buộc tuân thủ)

1. **Zero-dependency Static SPA**:
   - Dự án dùng thuần **Vanilla HTML / CSS / ES Modules** ở frontend và **Node.js built-in modules** (`node:fs`, `node:http`, `node:path`, `node:test`) ở scripts.
   - **Không** tự ý cài thêm npm dependencies, bundler (Vite/Webpack) hay UI framework (React/Vue/Tailwind) trừ khi người dùng yêu cầu rõ.
2. **Persistent SPA Shell (`index.html`)**:
   - Mọi thao tác chuyển Môn học / Chương / Bài học đều tải HTML động qua `fetch()` mà không reload trang để **đồng hồ Pomodoro** và **trình phát nhạc nền** chạy liên tục không bị ngắt.
3. **Strict Lazy-Loading**:
   - Các thư viện nặng (**Mermaid**, **draw.io viewer**, **Highlight.js**, **KaTeX**) chỉ được nạp trong `assets/js/diagram-renderer.js` khi bài học hiện tại thực sự có sử dụng.
4. **Static-host Ready**:
   - Web phải chạy được cả ở local (`npm run dev`) lẫn static hosting thuần (GitHub Pages / Cloudflare Pages).
   - Không dựa vào backend API; mọi trạng thái cá nhân (theme, tiến độ học, thống kê Pomodoro, nhạc yêu thích) lưu ở `localStorage` thông qua `assets/js/store.js`.
   - Tính năng dev-only (như SSE `/events`) chỉ được chạy khi `hostname` là `localhost` hoặc `127.0.0.1`.

---

## 2. Bản đồ mã nguồn (Repository Map)

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | App shell cố định (Topbar tab môn học, Pomodoro/Music popovers, Sidebar chương, Tab con bài học, TOC, Search modal, Lightbox). |
| `scripts/scan.mjs` | Quét `content/` và `music/` → sinh `data/content-manifest.json` và `data/music-manifest.json`. |
| `scripts/dev-server.mjs` | Local HTTP server (cổng `4173`), hỗ trợ đường dẫn UTF-8 tiếng Việt, HTTP `Range` (`206 Partial Content`) cho audio streaming và `fs.watch` + SSE live-reload. |
| `scripts/optimize-music.mjs` | Script tùy chọn dùng `ffmpeg` nén nhạc nặng trong `music/` sang `.mp3`/`.opus`. |
| `assets/css/tokens.css` | Biến CSS cho 3 theme: `[data-theme="light"]`, `[data-theme="sepia"]`, `[data-theme="dark"]`. |
| `assets/css/layout.css` | Bố cục shell, tab môn học, sidebar chương, thanh tab con bài học, TOC, Focus Mode, responsive mobile. |
| `assets/css/prose.css` | Typography bài đọc, bảng, `.callout`, code block, ảnh, khung `.diagram-frame`. |
| `assets/css/widgets.css` | Style cho Pomodoro popover, Music popover, Search modal (`Ctrl+K`) và Lightbox. |
| `assets/js/app.js` | Khởi chạy app, hash routing (`#mon/chuong/bai`), render điều hướng 3 cấp, đổi theme, Focus Mode, live-reload. |
| `assets/js/content-loader.js` | Fetch HTML bài học, parse fragment/full doc, chuẩn hóa đường dẫn tương đối cho ảnh/`.drawio`, sinh TOC. |
| `assets/js/diagram-renderer.js` | Lazy-load & render Mermaid, draw.io XML, SVG XML, Highlight.js, KaTeX. |
| `assets/js/lightbox.js` | Trình xem phóng to (zoom/pan) cho ảnh và biểu đồ. |
| `assets/js/pomodoro.js` | Đồng hồ Pomodoro (`30/5`, `60/10`, `Custom`), tự chuyển pha, chuông Web Audio + ducking nhạc, thống kê theo môn. |
| `assets/js/music-player.js` | `<audio preload="none">` streaming theo chủ đề, Shuffle/Random, yêu thích ♥, âm thanh nền Web Audio 0 KB. |
| `assets/js/search.js` | Tìm kiếm nhanh `Ctrl+K` không phân biệt dấu tiếng Việt. |
| `assets/js/store.js` | Wrapper quản lý toàn bộ khóa `localStorage` (`studyblog:*`). |
| `content/` | Thư mục chứa bài học HTML, ảnh và file `.drawio`. |
| `music/` | Thư mục chứa nhạc nền theo chủ đề (`lofi/`, `jazz/`, `yeu-thich/`, ...). |
| `data/` | File manifest tự sinh (`content-manifest.json`, `music-manifest.json`). **Không sửa tay**, luôn sinh bằng `npm run scan`. |
| `tests/scan.test.mjs` | Unit & integration tests chạy bằng `node --test`. |

---

## 3. Lệnh thường dùng

```bash
npm run scan            # Quét lại content/ & music/ -> cập nhật data/*.json
npm run build           # Alias của npm run scan (dùng trước khi deploy static)
npm run dev             # Chạy dev server tại http://localhost:4173 (tự scan & watch)
npm test                # Chạy kiểm thử tự động (node --test tests/*.test.mjs)
npm run optimize-music  # Xem trước file nhạc nặng có thể nén (thêm -- --apply để nén)
```

---

## 4. Hướng dẫn thêm / sửa bài học

### 4.1. Cấu trúc thư mục 3 cấp bắt buộc
```text
content/
└── <Số> - <Tên Môn Học>/              # Cấp 1 -> Tab Môn học trên cùng
    ├── _meta.json                     # Tùy chọn: { "title", "icon", "order", "description" }
    └── <Số> - <Tên Chương>/           # Cấp 2 -> Sidebar Chương bên trái
        ├── <Số> - <Tên Bài Học>.html  # Cấp 3 -> Tab con bài học ở đầu trang
        ├── <Số> - <Tên Bài Khác>/     # Hoặc bài dạng thư mục khi có nhiều tài nguyên riêng
        │   ├── index.html
        │   └── diagram.drawio
        └── hinh-minh-hoa.png          # Tài nguyên đi kèm trong cùng thư mục
```

### 4.2. Quy tắc đặt tên & tiêu đề
- **Sắp xếp**: Dùng prefix số ở đầu (`01 - `, `02 - `, `03.`) để đảm bảo thứ tự hiển thị ổn định.
- **Tiêu đề hiển thị**:
  - Tên có dấu tiếng Việt (`01 - Vòng Đời Tiến Trình.html`): tự bỏ prefix số làm tiêu đề.
  - Tên slug ASCII không dấu (`01-vong-doi-tien-trinh.html`): `scan.mjs` tự đọc `<h1>` hoặc `<title>` trong HTML.
  - Có thể ghi đè tiêu đề/thứ tự bằng `<meta name="lesson-title" content="...">` và `<meta name="lesson-order" content="1">`.
- Bỏ qua file/thư mục bắt đầu bằng `.` hoặc `_` (trừ `_meta.json`).

### 4.3. Quy tắc viết HTML bài học
- Ưu tiên viết **HTML fragment sạch** (bắt đầu từ `<h1>...</h1>`, không cần `<html>`/`<head>`/`<body>` thừa). Nếu là file HTML đầy đủ, `content-loader.js` vẫn tự trích `<body>` và giữ `<style>`.
- Bắt đầu bằng một thẻ `<h1>` và đoạn tóm tắt `<p class="lead">...</p>`.
- Dùng `<h2>` và `<h3>` cho các mục để **Mục lục (TOC)** tự sinh chính xác.
- Callout hỗ trợ sẵn:
  ```html
  <div class="callout note"><strong>Ghi nhớ:</strong> ...</div>
  <div class="callout tip"><strong>Mẹo:</strong> ...</div>
  <div class="callout warning"><strong>Lưu ý:</strong> ...</div>
  ```
- **Ảnh tương đối**: Đặt ảnh cùng thư mục bài học và tham chiếu bằng `./ten-anh.png` (client tự resolve URL tương đối và gắn Lightbox):
  ```html
  <figure>
    <img src="./so-do.png" alt="Mô tả ảnh rõ ràng" />
    <figcaption>Chú thích hình ảnh</figcaption>
  </figure>
  ```
- **Code block**: Dùng `<pre><code class="language-js">...</code></pre>` (nhớ escape `<`, `>`, `&` trong HTML).
- **Công thức Toán (KaTeX)**: Dùng `$...$` hoặc `\(...\)` cho inline, `$$...$$` cho block.

### 4.4. Quy tắc vẽ biểu đồ (Mermaid, draw.io XML, SVG XML)

1. **Mermaid**:
   ```html
   <pre class="mermaid" data-title="Luồng xử lý">
   flowchart LR
       A[Bắt đầu] --> B[Kết thúc]
   </pre>
   ```
2. **draw.io XML — File `.drawio` ngoài (khuyên dùng cho sơ đồ lớn)**:
   ```html
   <div class="drawio" data-src="./kien-truc.drawio" data-title="Kiến trúc hệ thống"></div>
   ```
3. **draw.io XML — Nhúng trực tiếp trong HTML**:
   > **CẢNH BÁO**: **BẮT BUỘC** bọc `<mxfile>` trong `<script type="application/drawio-xml">` hoặc `<template class="drawio">`. Tuyệt đối không đặt `<mxfile>` trực tiếp trong `<div>` vì HTML5 parser sẽ đổi chữ thường `<mxGraphModel>`/`<mxCell>` làm hỏng XML draw.io.
   ```html
   <script type="application/drawio-xml" data-title="Sơ đồ ngắn">
   <mxfile host="app.diagrams.net" version="24.7.17">
     <diagram id="d1" name="Page-1">
       <mxGraphModel>...</mxGraphModel>
     </diagram>
   </mxfile>
   </script>
   ```
4. **SVG XML thuần**:
   - Đặt trực tiếp `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" aria-label="Tiêu đề sơ đồ">...</svg>`. Hệ thống tự bọc `.diagram-frame` và gắn nút phóng to Lightbox.

### 4.5. Bước hoàn tất sau khi thêm/sửa bài học hoặc nhạc
- **Luôn chạy `npm run scan`** sau khi tạo, đổi tên, di chuyển hoặc xóa bất kỳ file nào trong `content/` hoặc `music/` để cập nhật `data/content-manifest.json` và `data/music-manifest.json`.

---

## 5. Quy ước khi sửa mã nguồn (Code Guidelines & Pitfalls)

- **Chủ đề màu (Themes)**: Mọi màu sắc mới phải dùng CSS custom properties trong `assets/css/tokens.css` và hoạt động hài hòa trên cả 3 theme (`light`, `sepia`, `dark`) cũng như khi bật `body[data-focus="true"]`.
- **Đường dẫn tiếng Việt**: Khi fetch tài nguyên từ `content/` hoặc `music/`, luôn mã hóa từng segment bằng `encodePathSegments()` trong `assets/js/content-loader.js` (không dùng `encodeURI` đơn lẻ khi tên file có ký tự đặc biệt).
- **Không làm ngắt Pomodoro & Music**: Tránh thao tác reload trang (`location.reload()`) khi điều hướng nội bộ; mọi chuyển đổi bài học phải đi qua `selectRoute()` trong `assets/js/app.js`.
- **Bảo toàn tương thích `scan.mjs`**: Nếu thay đổi logic quét thư mục hoặc HTTP server trong `scripts/`, phải cập nhật và chạy `tests/scan.test.mjs`.

---

## 6. Checklist xác minh trước khi hoàn thành tác vụ

- [ ] Đã chạy `npm run scan` và xác nhận `data/content-manifest.json` / `data/music-manifest.json` phản ánh đúng thay đổi.
- [ ] Đã chạy `npm test` và toàn bộ test đều pass (`0 fail`).
- [ ] Nếu sửa giao diện hoặc thêm bài có biểu đồ phức tạp: đã kiểm tra trên `http://localhost:4173` (không lỗi console, biểu đồ/ảnh/toán hiển thị đúng, Lightbox và đổi theme hoạt động bình thường).
