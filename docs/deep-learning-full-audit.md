# Báo cáo hoàn tất Migrate môn CO5085 — Deep Learning (11 Chương, 59 Bài học)

## 1. Nguồn tài liệu & Phạm vi thực hiện
- **Thư mục nguồn:** `/home/anhpd/HCMUT Learning on Linux/HK261/CO5085_DeepLearning/updated-slide-oct26/updated-slide-oct26/`
- **Quy tắc chống trùng lặp & song ngữ:**
  - Loại trừ toàn bộ file ghép `*_merged.pdf` (`02-foundation_merged.pdf`, `03-cnn_merged.pdf`, `10-llms_merged.pdf`).
  - Các chương song ngữ (`07-segmentation`, `08-detection`, `09-generative`, `11-mm`) đọc bản `.VNE.pdf` làm trục chính và đối chiếu `.ENE.pdf` để giữ chuẩn xác thuật ngữ tiếng Anh.
- **Đích trên StudyBlog:** `content/04 - Deep Learning/` (`order: 4`, 11 chương, 59 bài học HTML fragment + `_meta.json` + `_import-source.json`).

## 2. Bản đồ chi tiết 11 Chương & Tài nguyên đồ họa / Tương tác

| Chương | Thư mục nguồn (PDFs) | Số bài | Hình ảnh `_figures/` crop từ slide | SVG `data-diagram-theme="auto"` & Widget |
|---|---|---|---|---|
| **01 – Course Introduction** | `01-introduction/Course_intro.pdf` (25p) | 1 | — | Bảng 11 chương, trọng số đánh giá |
| **02 – Foundation** | `02-foundation/01..09.pdf` (276p) | 11 | 5 (`linear`, `logistic`, `softmax`, `loss-surface-gd`, `computational-graph`) | 3 SVG + `dl-loss-explorer`, `dl-metrics-matrix`, `dl-activation-grad` |
| **03 – Convolutional Neural Networks** | `03-cnn/01..09.pdf` (349p) | 11 | 3 (`conv2d-single-filter`, `conv2d-multi-channel`, `conv2d-multi-filter`) | 5 SVG (Tổng quan, DW/PW, ASPP, Norm, Blocks, Backbone) + `dl-conv2d-calc` |
| **04 – Recurrent Neural Networks** | `04-rnn/RNN-Summary.pdf` (42p) | 4 | 2 (`lstm-cell-slide25`, `gru-cell-slide31`) | 1 SVG (5 sequence patterns) + PyTorch/Keras trap |
| **05 – Transformers** | `05-transformers/Lecture1, Lecture2, notes` (129p) | 6 | — | 4 SVG (Pipeline, Pre/Post-Norm, 3 Families) + `dl-attention-calc` |
| **06 – Self-Supervised Learning** | `06-selfsupervised/Lecture, notes` (82p) | 4 | — | 2 SVG (2-Phase SSL, DINO Student–EMA Teacher) + Ma trận 2N views |
| **07 – Image Segmentation** | `07-segmentation/Segmentation.VNE/ENE.pdf` (92p) | 5 | — | 2 SVG (Dense Taxonomy, UNet Skips) + `dl-iou-nms` (IoU/Dice) + code `ce_dice_loss` |
| **08 – Object Detection** | `08-detection/Detection-overview (29p), VNE/ENE (85p)` | 4 | 3 (`yolo-dataset-format`, `yolo-dfl-head`, `detr-architecture`) | `dl-iou-nms` (Box IoU/NMS) + `TaskAlignedAssigner`, DFL, Hungarian cost 3×4 |
| **09 – Generative Models for Images** | `09-generative/Generative4IM.VNE/ENE.pdf` (58p) | 4 | 4 (`gan-training`, `ddpm-forward`, `ddpm-training`, `ddpm-reverse`) | 1 SVG (VAE Reparameterization Trick) + chứng minh ELBO + Algorithm 2 |
| **10 – Large Language Models** | `10-llms/01-Gen4TXT (18p), 02-GPTDecArch (20p), 03-ModernLLMs (60p)` | 4 | — | 1 SVG (7 Linear targets trong Causal Decoder) + `dl-kv-cache` (GQA/MHA/MQA) |
| **11 – Multimodal Models** | `11-mm/mm.VNE/ENE.pdf` (94p) | 5 | 1 (`qformer-architecture-slide70`) | 7 Fusion taxonomy, CLIP vs SigLIP code, BLIP-2/LLaVA/Flamingo, Multitask & tổng kết 11 chương |

## 3. Lỗi phát hiện & khắc phục trong kiểm thử
1. **Tiêu đề Part 5 Chương 3 hiển thị `normalization` trong sidebar:** `scripts/scan.mjs` kiểm tra `isAsciiSlug()` yêu cầu dấu `-` hoặc `_` trong phần tên sau prefix số; tên `06-normalization.html` chỉ có một từ nên không tự trích `<h1>`. Đã thêm `<meta name="lesson-title" content="Part 5 – Normalization Layers (BN, IN, LN, GN)" />` theo đúng quy tắc §4.2 của `AGENTS.md`, chạy lại `npm run scan` và xác nhận trình duyệt hiển thị đúng `Part 5 – Normalization Layers (BN, IN, LN, GN)`.
2. **Tinh chỉnh biên crop slide 20 (Detection DFL) & slide 35 (GAN):** Cắt bỏ hoàn toàn vệt tiêu đề xanh phía trên và kiểm tra trực quan từng PNG trong `_figures/` trước khi nhúng.

## 4. Kết quả xác minh cuối cùng
- `npm run scan`: `4 subjects, 19 chapters, 125 lessons | 3 music genres, 0 tracks` (môn `Deep Learning`: đủ 11 chương, 59 bài học; 0 ảnh thiếu, 0 ảnh thừa trong `_figures/`).
- `npm test`: **44/44 tests pass** (`tests/dl-models.test.mjs`, `tests/music-theory.test.mjs`, `tests/indexing-models.test.mjs`, `tests/lesson-widgets.test.mjs`, `tests/scan.test.mjs`, `tests/notable.test.mjs`).
- `node --check assets/js/app.js assets/js/content-loader.js assets/js/dl-models.js assets/js/lesson-widgets.js`: hợp lệ, thoát mã `0`.
- Trình duyệt thực tế (`http://localhost:4175`, 0 lỗi console, 0 request lỗi):
  - Xác nhận đủ 11 chương (`0/59` bài) trong sidebar, Pomodoro đếm liên tục khi chuyển qua nhiều chương khác nhau.
  - Kiểm thử trực tiếp cả 7 loại widget DL (`dl-loss-explorer`, `dl-metrics-matrix`, `dl-activation-grad`, `dl-conv2d-calc`, `dl-attention-calc`, `dl-iou-nms`, `dl-kv-cache`).
  - Xác nhận toàn bộ 18 ảnh `_figures/*.png`, SVG `data-diagram-theme="auto"`, Lightbox, 3 theme (`light`, `sepia`, `dark`) và mobile `390×844` (0px tràn ngang toàn trang).
