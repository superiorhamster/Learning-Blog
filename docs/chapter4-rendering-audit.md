# Rà soát Chương 4 và hoàn tác căn giữa mũi tên

Ngày kiểm tra: 15/12/2026.

## Phạm vi và nguồn

Đọc lại cả hai tin nhắn trong [Tóm tắt chương 4](https://chatgpt.com/c/6b1273a6-736c-83ec-8e8f-2639a946ca13); thread đã hết cursor. Đối chiếu đủ **9 bài hiện đã nhập**, gồm tổng quan và Part 1–8. Không đọc hoặc nhập PDF. Giữ bản HTML trước sửa để kiểm tra nội dung, không chạy lại importer cũ.

Giới hạn vẫn còn: công cụ chỉ trả 20.000 ký tự cho bản chi tiết `d79153e4-0538-4828-a6ea-050f4608b62c`, dừng giữa bảng AI Serving ở mục 8.2. Part 9–13 mới có tên trong lộ trình, chưa có đủ nội dung chi tiết. Không khẳng định đã rà soát phần chưa đọc được hoặc phục hồi giống nguồn 100%.

## Hoàn tác mũi tên

Khôi phục `.prose .lesson-flow-arrow` về `margin: 8px 0`, bỏ `align-self: center` được thêm ở lượt trước. Không xóa mũi tên gốc hoặc thay các quy tắc căn chỉnh có sẵn trước lượt sửa đó.

Đã kiểm tra bài trong ảnh của người dùng ở Chương 2, Part 1: 13 mũi tên con trực tiếp của các bước danh sách có `margin: 8px 0px`, `align-self: auto` và khoảng cách đến mép trái khối cha bằng 0px. Lỗi co cột bài đọc trong Focus Mode mobile đã sửa ở lượt trước được giữ lại; đây là thay đổi bố cục riêng.

## Kết quả từng bài

| Bài | Rà soát / chỉnh sửa |
|---|---|
| Tổng quan | Đối chiếu hai lộ trình 13 phần / 8 nhóm và ghi chú nguồn thiếu; giữ nguyên nội dung |
| Part 1 – Modern Applications | Gom Monolith/Microservices thành hai mô hình so sánh; giữ heading và toàn bộ prose/list. Tách Real-time Analytics / Fraud Detection thành hai consumer độc lập; sửa icon Query/Response/Retrieval |
| Part 2 – Workload Analysis | Trình bày 10.000 request và p99 = 250 ms bằng thẻ số liệu; không dựng histogram hoặc các percentile khác khi thiếu dataset |
| Part 3 – Data Distribution | Thẻ so sánh Partitioning / Replication dùng đúng định nghĩa và mục tiêu trong bảng, không giả tạo key/shard/node |
| Part 4 – Challenges | Thay icon đồng hồ, schema và nhóm người dùng cho More Speed / Complexity / Consumers |
| Part 5 – Reference Architecture | Sửa icon Ingestion / Event Backbone / Serving; giữ bảng input/output và Control Plane; chưa thêm đường nối hình gốc bị thiếu |
| Part 6 – Batch/CDC/Streaming | Đưa cảnh báo Exactly-once end-to-end vào callout; giữ nguyên điều kiện và các kỹ thuật liên quan |
| Part 7 – Lakehouse | Medallion có đúng ba tầng Bronze/Silver/Gold; Cleaning/Deduplication/Validation và Business Transformation/Aggregation là nhãn chuyển tiếp, không còn là hai tầng dữ liệu phụ. Ví dụ tài chính của từng tầng lấy nguyên từ bảng nguồn |
| Part 8 – Serving/AI | Sửa icon Data Products; đặt ghi chú thiếu Serving Path và phần bảng AI chưa đầy đủ ngay tại mục liên quan |

Tổng cộng **9 vùng nội dung và 15 icon trang trí** được sửa trong **8 bài**; tổng quan được kiểm tra và giữ nguyên. Icon dùng `currentColor` / token, `aria-hidden`, không bị bọc thành sơ đồ Lightbox. Không thêm dependency, backend, JavaScript tương tác hay quiz giả.

## Bảo toàn và kiểm tra

- Giữ đủ **21 bảng hoàn chỉnh**, đối chiếu từng hàng và số lần lặp với bản trước sửa. H1/H2/H3, nội dung code và SVG/XML được kiểm tra; không có ký hiệu import, token tạm hoặc đường dẫn PDF.
- `npm run scan`: **3 môn, 8 chương, 62 bài**; Chương 4 vẫn 9 bài. `npm test`: **18 pass, 0 fail**; `git diff --check` đạt.
- Mở đủ 9 bài qua SPA trên desktop và mobile **390 × 844**: mỗi bài một H1, TOC hoạt động, không tràn ngang toàn trang, không `.katex-error`, không icon bị tạo khung Lightbox. Console không có error/warning.
- Xem trực tiếp thẻ Monolith/Microservices và ba tầng Medallion; kiểm tra light/sepia/dark, Focus Mode mobile (cột bài đọc 335px). Các bảng rộng vẫn cuộn riêng. Không áp lại quy tắc căn giữa mũi tên đã hoàn tác.
- Pomodoro giữ trạng thái đang chạy khi chuyển từ bài cũ sang Part 8 qua SPA; phiên thử đã đặt lại. Theme light, Focus Mode tắt và viewport được khôi phục.

Các phần còn thiếu nguồn, đặc biệt phần cuối Part 8 và Part 9–13, vẫn được ghi chú trong bài và `_import-source.json`; không dùng PDF bù nội dung.
