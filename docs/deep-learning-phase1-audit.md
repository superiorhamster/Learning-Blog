# Báo cáo rà soát Đợt 1 — CO5085 Deep Learning (Chương 01 & 02)

## 1. Phạm vi & Nguồn tài liệu
- **Nguồn:** `/home/anhpd/HCMUT Learning on Linux/HK261/CO5085_DeepLearning/updated-slide-oct26/updated-slide-oct26/`
  - `01-introduction/Course_intro.pdf` (25 trang)
  - `02-foundation/01-ProblemFormulation.pdf` → `09-TrainingANN.pdf` (9 PDFs, tổng 276 trang; đã loại trừ file ghép `02-foundation_merged.pdf`)
- **Đích:** `content/04 - Deep Learning/` (`01 - Course Introduction` — 1 bài, `02 - Foundation` — 11 bài; tổng 12 bài).
- **Phong cách:** Ghi chú ôn thi súc tích (tiếng Việt + giữ nguyên thuật ngữ tiếng Anh chuyên ngành, công thức KaTeX, bảng so sánh, callout bẫy dễ nhầm, trích dẫn số slide).

## 2. Sơ đồ, Hình ảnh & Widget đã kiểm chứng
- **Sơ đồ SVG thích ứng theme (`data-diagram-theme="auto"`):**
  - Pipeline học có giám sát Chương 2 (`01-tong-quan.html`, kèm bảng quan hệ `<details class="lesson-details">`)
  - Khối FC Linear Regression (`04-linear-regression.html`)
  - Kiến trúc MLP Feature Transformer + Head (`09-multilayer-perceptron.html`)
- **Hình crop trực tiếp từ slide PDF gốc (`02 - Foundation/_figures/`, đã kiểm tra trực quan từng file):**
  - `linear-capacity-slide4.png`, `logistic-capacity-slide9.png`, `softmax-capacity-slide11.png` (`08-model-capacity-inductive-bias.html`)
  - `loss-surface-gd-slide5.png`, `computational-graph-slide20.png` (`10-training-ann.html`)
- **3 Widget mô phỏng cục bộ (lazy-loaded qua `assets/js/lesson-widgets.js`, logic thuần ở `assets/js/dl-models.js`):**
  - `dl-loss-explorer` (`06-loss-functions.html`): Regression (MSE/MAE/Huber), Binary (BCE/Focal), Multiclass (Softmax + CE).
  - `dl-metrics-matrix` (`07-evaluation-metrics.html`): Confusion Matrix kèm preset mẫu slide `(4,1,1,4)` và preset mất cân bằng `1:99`.
  - `dl-activation-grad` (`09-multilayer-perceptron.html`): Sigmoid, Tanh, ReLU, Leaky ReLU, SiLU/Swish, GELU và suy giảm gradient qua `L` tầng.
- **Lưu ý đối chiếu nguồn:** Tại `09-TrainingANN.pdf` slide 23, dòng cuối in thiếu hệ số $w$ ở $\partial y/\partial x_2$; bài `10-training-ann.html` trình bày đúng công thức đối xứng $w F'(t) + G'(t)$ và ghi chú rõ cho người học.

## 3. Lỗi hiển thị phát hiện & đã khắc phục trong quá trình kiểm thử
1. **Nhân bản chữ KaTeX trong mục lục `#toc-list`:** Sửa `assets/js/content-loader.js` bằng `getHeadingLabel()` loại `.katex-mathml` khỏi bản sao heading trước khi lấy `textContent`, đồng thời chuẩn hóa heading thuần cho bài `07` và `09`.
2. **Tràn ngang toàn trang trên mobile `390px` ở bài có KaTeX & bảng rộng:** Tự động bọc mọi `<table>` vào `.lesson-table-scroll` trong `content-loader.js`, thêm `.prose .katex { position: relative; }` trong `prose.css` và `overflow-x: clip;` cho `html, body` trong `layout.css` (giữ nguyên `position: sticky` của `.topbar`).

## 4. Kết quả kiểm thử
- `npm run scan`: 4 môn học, 10 chương, 74 bài học (nhận đủ `Deep Learning`: 2 chương, 12 bài).
- `npm test`: **30/30 tests pass** (gồm 4 suite unit test mới trong `tests/dl-models.test.mjs`).
- `node --check assets/js/dl-models.js assets/js/lesson-widgets.js assets/js/content-loader.js`: hợp lệ.
- Kiểm thử trình duyệt trực tiếp tại `http://localhost:4175`: 0 lỗi console/network; kiểm tra đủ 3 theme (`light`, `sepia`, `dark`), mobile `390x844` (0px tràn ngang, bảng cuộn cục bộ, topbar sticky), Lightbox, KaTeX và tương tác trực tiếp cả 3 widget.

## 5. Phạm vi còn lại (Đợt 2–4)
- Chưa triển khai các chương `03-cnn` → `11-mm` (chờ người dùng duyệt chất lượng mẫu Đợt 1).
