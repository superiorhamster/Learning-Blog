# Đối chiếu quan hệ trong sơ đồ với slide

Ngày rà soát: 15/12/2026.

## Phạm vi và nguồn

Người dùng báo hệ hỗ trợ chẩn đoán bị biến thành chuỗi hộp và cho phép dò slide để xác minh. Đợt này kiểm kê các khối sơ đồ trong 57 bài Data Engineering hiện có: 40 `.lesson-flow` và 170 khối architecture/comparison/star trước sửa. Đây là bước tìm dấu hiệu sai cấu trúc, không phải xác minh toàn bộ hình với toàn bộ slide của năm chương.

Đối chiếu trực quan các slide có liên quan trong hai tài liệu đính kèm chat:

- **Data Engineering – Chapter 1 – Database Design**: slide 10 (diagnosis), 23 (DBMS), 31 (Three-Schema), 32 (data independence), từ [chat Chương 1](https://chatgpt.com/c/6b200927-e0c8-83ec-94e9-5e53e14a9789). Bài Database Fundamentals gắn source message `655560fb-cb3a-4095-ab5a-164f3cfa4b5e`.
- **Data Engineering – Chapter 2 – Data Warehouse and Data Management Architecture Design**: slide 52 (Business Dimensional Lifecycle), 71 (Inmon), 102 (SCD), 138 (ETL/ELT), từ [chat Chương 2](https://chatgpt.com/c/6b129fb9-3dfc-83ec-8259-ace9efebee7e).
- Hai ảnh người dùng cung cấp cho thấy khác biệt giữa bản chat và web ở bài Database Fundamentals, mục 1.3.

Chỉ thêm **5 ảnh sơ đồ PNG** cần thiết vào `_figures/`, không thêm file PDF hoặc nhập lại văn bản từ cả bộ slide. Các SVG đơn giản được dựng lại bằng token của dự án; sơ đồ dày nhiều đường nối dùng hình gốc, giữ cả vòng phản hồi, đầu mũi tên và chú giải. Các phần nguồn chat bị cắt từ trước vẫn giữ ghi chú thiếu; việc dò một số slide không giải quyết toàn bộ phần thiếu đó.

## Sửa 16 khu vực trong 9 bài

| Bài | Cấu trúc được sửa |
|---|---|
| Chương 1 · Tổng quan | Three-Schema: các External View ngang hàng cùng ánh xạ vào Conceptual Schema. |
| Chương 1 · Part 1 – Database Fundamentals | Diagnosis; DBMS; Three-Schema; gắn đúng ví dụ hình cho Structured / Semi-structured / Unstructured; gắn trạng thái thay đổi với đúng mức schema. |
| Chương 1 · Part 8 – Normalization & Decomposition | Lossless Join và Dependency Preservation là hai tiêu chí song song sau phân rã. |
| Chương 1 · Notable Concepts | Cùng cấu trúc Three-Schema như bài chi tiết. |
| Chương 2 · Part 1 – Data Management & DW Fundamentals | Source A và Source B là hai đầu vào độc lập hội tụ vào Mapping, không có cạnh Source A → Source B. |
| Chương 2 · Part 4 – Dimensional Modeling & Star Schema | Hình gốc lifecycle có ba nhánh hội tụ và vòng phản hồi. |
| Chương 2 · Part 5 – Inmon & Kimball | Operational / DW Model là hai mô hình ngang hàng từ Corporate Model; thay lifecycle tuần tự bằng hình gốc. |
| Chương 2 · Part 6 – SCD | Stored Record / Source Record là hai đầu vào so sánh; thêm hình quyết định CRC match/different, bản ghi mới và các loại SCD. |
| Chương 2 · Part 9 – Data Pipeline & Data Integration | Monitoring thành bốn thẻ chỉ số/giá trị; ETL giữ Transform ↔ Staging; ELT giữ Target → Transform → Target. |

### Hệ hỗ trợ chẩn đoán – slide 10

SVG gồm 7 thành phần và 9 cạnh có hướng. Nhãn quan hệ không còn thành hộp xử lý:

| Từ | Đến | Nhãn |
|---|---|---|
| Patients / Physicians | Diagnosis Interface | Patient symptoms |
| Diagnosis Interface | Patients / Physicians | Diagnoses |
| Diagnosis Interface | Inference Engine | Patient symptoms |
| Inference Engine | Diagnosis Interface | Diagnoses |
| Physicians | Knowledge Update Interface | New knowledge |
| Knowledge Update Interface | Knowledge Base | New knowledge |
| Knowledge Base | Inference Engine | Rules |
| Diagnosis Interface | Case Repository | Session Information |
| Case Repository | Analyst | Historic data |

Slide gốc có nhánh Knowledge Update Interface mà ảnh chat người dùng đưa không thể hiện. Session Information bắt đầu ở **Diagnosis Interface**, không phải Inference Engine. Bản web mới theo slide và nói rõ căn cứ ở caption.

### Quy tắc thể hiện

- Three-Schema dùng các cạnh hai chiều cho mapping; Internal Schema nối cấu trúc tới Stored Database. Mapping là nhãn cạnh.
- SVG có `data-node-id`, `data-from`, `data-to`, `data-direction`, `data-diagram-theme="auto"`; bảng quan hệ mở bằng `<details>` hỗ trợ đọc trên mobile.
- Ảnh slide dùng Lightbox sẵn có và giữ bảng màu gốc trên cả theme tối. Không thêm dependency hoặc thay đổi shell.
- Giữ lại chú giải thành phần của chat dưới hình lifecycle và ETL/ELT dưới dạng danh sách không có cạnh tuần tự giả.
- Không thay đổi lại vị trí mũi tên dùng chung đã được người dùng yêu cầu undo.

## Xác minh

- Đối chiếu nội dung trước/sau của cả 9 bài: giữ các hàng bảng hoàn chỉnh, code, H1/H2/H3 và công thức LaTeX; các SVG sau sửa parse được thành XML hợp lệ.
- `npm run scan`: 3 môn, 8 chương, 62 bài toàn dự án; 57 bài Data Engineering.
- `npm test`: **20/20 đạt**. Hai kiểm thử mới bảo vệ các quan hệ có hướng của diagnosis và các nhánh/mapping của Three-Schema; chúng bổ sung cho kiểm tra trực quan.
- Mở đủ 9 bài qua SPA trên desktop và viewport **390 × 844**: H1 đúng bài, TOC sinh được, không có `.diagram-error` / `.katex-error`, không tràn ngang toàn trang. Console không có warning/error trong phiên kiểm tra.
- Xem trực tiếp Lightbox của diagnosis, Three-Schema, DBMS, Kimball, SCD, ETL và ELT. Kiểm tra SVG theo theme sáng/tối, đổi qua sepia; ảnh bảng màu cố định giữ nền trắng sau khi mở SVG theme tối. Thử zoom lên 125%.
- Xem diagnosis trong Lightbox ở Focus Mode mobile: hình vừa khung ban đầu, zoom hoạt động, trang không tràn ngang. Chuyển các bài khi Pomodoro đang chạy vẫn giữ bộ đếm. Không có bài nhạc trong manifest nên chưa thử phát nhạc thực tế.
- Sau kiểm tra đã khôi phục light, viewport mặc định, Focus Mode tắt và đặt lại phiên Pomodoro thử về 30:00.

## Giới hạn

Không khẳng định mọi hình trong mọi chương đã giống nguồn 100%. Kiểm kê HTML giúp phát hiện lỗi chuyển đổi; đợt này xác minh theo slide cho các sơ đồ nêu trên. Không kiểm tra từng trang của hai bộ slide, không nhập bổ sung phần chat bị cắt, không khôi phục quiz/widget thiếu dữ liệu. Báo cáo cũ được gắn ghi chú để không coi kết quả kiểm tra bố cục là bằng chứng toàn bộ quan hệ đã chính xác.
