# Rà soát hiển thị Chương 1 và Chương 2

> Đây là báo cáo của lần nhập/rà soát trước. Lần đối chiếu quan hệ tiếp theo vẫn phát hiện các sơ đồ bị nối tuần tự sai, gồm hệ chẩn đoán, DBMS, Three-Schema, Kimball và ETL/ELT. Xem [bản sửa theo slide và giới hạn xác minh](diagram-semantics-audit.md); những mô tả “đúng quan hệ” bên dưới không được dùng như kết luận kiểm chứng toàn bộ sơ đồ.

## Nguồn và phạm vi

- [Chat Chương 1](https://chatgpt.com/c/6b200927-e0c8-83ec-94e9-5e53e14a9789) và [chat Chương 2](https://chatgpt.com/c/6b129fb9-3dfc-83ec-8259-ace9efebee7e): đã đọc hết các trang trả về, đối chiếu các tin nhắn tóm tắt từng Part có trong hai thread.
- Đã kiểm tra 24 bài trong dự án; sửa 22 bài. Part 4 và Cheat Sheet Chương 1 chỉ gồm bảng/công thức và đã hiển thị đúng.
- Phạm vi chỉ dùng nội dung chat khôi phục được; bỏ qua hoàn toàn PDF theo yêu cầu.
- Bản đọc hiện có giới hạn 20.000 ký tự cho mỗi tin nhắn dài. Việc đi hết cursor không cung cấp được phần cuối của các tin nhắn bị cắt. Không khẳng định đã phục hồi toàn bộ nội dung gốc.

## Kết quả theo bài

Các sơ đồ được dựng lại bằng HTML/CSS/SVG theo quan hệ và nhãn trong nội dung nguồn. Mô phỏng dùng dữ liệu ví dụ có sẵn và Vanilla JS; không phải mã widget nội bộ của ChatGPT.

| Chương / bài | Hiển thị đã đối chiếu / sửa | Mô phỏng chạy trong web |
|---|---|---|
| 1 · [Tổng quan Chương 1 – Database Design](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/01-tong-quan.html) | Three-Schema, lược đồ mapping và thẻ khái niệm | — |
| 1 · [Part 1 – Database Fundamentals](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/02-database-fundamentals.html) | DIKW, Data Model, DBMS, Data Independence và kiến trúc ba tầng | — |
| 1 · [Part 2 – Database Design Process](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/03-database-design-process.html) | Sáu giai đoạn thiết kế, nhánh 2a/2b song song, mapping logic | — |
| 1 · [Part 3 – ER & EER Modeling](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/04-er-eer-modeling.html) | Entity, participation, specialization và các ràng buộc EER | Ràng buộc EER |
| 1 · [Part 4 – Relational Data Model](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/05-relational-data-model.html) | Bảng và công thức gốc đã hiển thị đúng; không cần đổi bố cục | — |
| 1 · [Part 5 – Data Model Mapping](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/06-data-model-mapping.html) | Lược đồ mapping, specialization và lựa chọn phương án | Chọn mapping |
| 1 · [Part 6 – Database Design Guidelines](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/07-database-design-guidelines.html) | Anomaly, phân rã và so sánh thiết kế quan hệ | Update / delete anomaly |
| 1 · [Part 7 – Functional Dependencies](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/08-functional-dependencies.html) | FD, bao đóng, minimal cover và các bước suy diễn | Bao đóng |
| 1 · [Part 8 – Normalization & Decomposition](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/09-normalization-decomposition.html) | Normal forms, N–D–L, decomposition và JOIN | Normal forms, Natural JOIN |
| 1 · [Part 9 – Physical Design & Optimization](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/10-physical-design-optimization.html) | Physical design, indexing, partition và denormalization | Partition pruning |
| 1 · [Notable Concepts](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/11-notable-concepts.html) | Các thẻ khái niệm và lược đồ tổng hợp | — |
| 1 · [Cheat Sheet – Functional Dependencies](../content/03%20-%20Data%20Engineering/01%20-%20Database%20Design/12-cheat-sheet.html) | Bảng / công thức gốc đã hiển thị đúng; không cần đổi bố cục | — |
| 2 · [Tổng quan Chương 2 – Data Warehouse & Data Management](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/01-tong-quan.html) | Thẻ tổng quan kiến trúc và SCD | SCD 0–3 |
| 2 · [Part 1 – Data Management & Data Warehouse Fundamentals](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/02-data-management-data-warehouse-fundamentals.html) | DW, granularity, luồng chi tiết / tổng hợp song song | — |
| 2 · [Part 2 – Modern Data Management Architectures](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/03-modern-data-management-architectures.html) | Streaming, Lake / Lakehouse, Lambda / Kappa và các tầng | — |
| 2 · [Part 3 – Data Warehouse Architecture](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/04-data-warehouse-architecture.html) | Thành phần và các tầng Data Warehouse | — |
| 2 · [Part 4 – Dimensional Modeling & Star Schema](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/05-dimensional-modeling-star-schema.html) | Star / Snowflake, fact–dimension, hierarchy và grain | — |
| 2 · [Part 5 – Inmon & Kimball Approaches](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/06-inmon-kimball-approaches.html) | Inmon / Kimball, role-playing dimension và quy trình | — |
| 2 · [Part 6 – Slowly Changing Dimensions (SCD)](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/07-slowly-changing-dimensions.html) | Trạng thái Education / Strategy và cách lưu lịch sử SCD | SCD 0–3 |
| 2 · [Part 7 – OLAP & Multidimensional Analysis](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/08-olap-multidimensional-analysis.html) | Cube, phép toán OLAP, FASMI và kiến trúc MOLAP / ROLAP / HOLAP | OLAP Paris |
| 2 · [Part 8 – Data Mining & Knowledge Discovery](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/09-data-mining-knowledge-discovery.html) | KDD, các tác vụ mining và DW → OLAP / mining → BI | — |
| 2 · [Part 9 – Data Pipeline & Data Integration](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/10-data-pipeline-data-integration.html) | Pipeline, ETL / ELT, retry và các kiến trúc Azure / Oracle | Idempotency / retry, ETL / ELT |
| 2 · [Part 10 – Related Technologies](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/11-related-technologies.html) | Hadoop, HDFS / YARN, Hive, Delta Lake và các lớp truy cập | — |
| 2 · [Summary, Case Study & Review](../content/03%20-%20Data%20Engineering/02%20-%20Data%20Warehouse%20%26%20Data%20Management/12-summary-case-study-review.html) | Kiến trúc tổng kết, Star Schema thương mại điện tử và phân tích sales | Sales analysis |

## Tương tác và renderer

13 khối mô phỏng thuộc 12 loại: EER, mapping, anomaly, bao đóng, normal form, JOIN, partition pruning, SCD (hai ví dụ), OLAP, retry, ETL/ELT và sales. Module chỉ import khi bài có `data-lesson-widget`. Không thêm dependency hoặc backend. Các bảng và ví dụ gốc vẫn hiện khi module chưa tải.

Icon dùng `currentColor` và được loại khỏi cơ chế phóng to sơ đồ; SVG chứa nội dung thực vẫn dùng Lightbox. Sơ đồ có các nhánh song song đúng vị trí; governance/orchestration/monitoring là lớp xuyên suốt pipeline. Fact nằm giữa các dimension trong Star Schema trên desktop, chuyển thành các thẻ dễ đọc trên mobile.

## Giới hạn còn lại của nguồn

- **Quiz và checklist:** bản đọc không chứa đầy đủ câu hỏi, lựa chọn, lời giải hoặc trạng thái gốc. Không tạo quiz hoặc trạng thái giả.
- **Bus Matrix:** không có đủ giá trị từng ô để dựng lại ma trận tương tác chính xác. Giữ phần giải thích khôi phục được.
- **Delta Lake Time Travel:** không có đủ snapshot / phiên bản dữ liệu để tái hiện widget gốc. Giữ lý thuyết và code có trong nguồn.
- **OLAP:** mô phỏng chỉ dùng mặt cắt Store = Paris có đầy đủ số liệu trong bảng; không suy đoán các mặt khác của cube.
- **Các đoạn cuối bị cắt:** xem `note` từng bài trong hai file `_import-source.json`. Chương 1 gồm phần cuối ER/EER, Mapping, FD, Normalization, Physical Design và Notable Concepts; Relational Data Model lấy từ Notable Concepts. Chương 2 gồm phần cuối Dimensional Modeling, Inmon/Kimball, ví dụ SCD Type 6–7, Pipeline Lifecycle, bảng kết luận Related Technologies và Review câu 8–13. Bảng tổng hợp SCD lấy được từ tổng quan; không đồng nghĩa đã có toàn bộ ví dụ chi tiết.

## Xác minh

- `npm run scan`: 3 môn, 5 chương, 29 bài toàn dự án; 24 bài Data Engineering.
- `npm test`: 7/7 đạt (scan/server và các thuật toán mô phỏng).
- Đối chiếu trước/sau 24 bài: giữ nguyên các bảng, code block, công thức block/inline và nội dung đoạn văn hoàn chỉnh; SVG XML hợp lệ.
- Mở đủ 24 bài qua SPA trên desktop và viewport 390 × 844: không lỗi console/KaTeX, không tràn ngang toàn trang; cả 13 widget khởi tạo đúng.
- Đã thao tác các mô phỏng và đối chiếu kết quả, gồm closure A⁺, lossy/lossless JOIN, anomaly, SCD, OLAP Dice, retry, ETL/ELT và tổng hợp sales.
- Đã xem trực tiếp Star Schema, DBMS và widget trên các theme sáng / sepia / tối; kiểm tra Lightbox và Focus Mode cùng việc điều hướng giữ shell.
