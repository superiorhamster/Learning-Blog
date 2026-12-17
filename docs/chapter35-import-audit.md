# Nhập Chương 3.5 – Indexing & Query Performance

Ngày kiểm tra: 15/12/2026.

Lượt rà soát sau nhập: [70 vùng render được sửa và kết quả kiểm tra toàn chương](chapter35-rendering-audit.md). Các số lượng bên dưới mô tả trạng thái của lần nhập ban đầu.

## Nguồn và phạm vi

Đã đọc hết hai trang của [Tóm tắt chương 3.5](https://chatgpt.com/c/6b20ba03-5190-83ec-96d7-549573b78aa7), gồm tổng quan và các tin nhắn tóm tắt từng phần. Không có liên kết cuộc trò chuyện riêng trong những tin nhắn đọc được. Không nhập PDF, không lấy thêm nội dung từ PDF.

Chương được đặt trong `content/03 - Data Engineering/04 - Indexing & Query Performance/`, thứ tự hiển thị 3.5. Có 13 bài: tổng quan và Part 1–12. Mỗi bài được gắn source message trong `_import-source.json`; các Part xuất hiện như tệp dưới thư mục chương ở sidebar trái.

| Bài | Nội dung và cách hiển thị |
|---|---|
| Tổng quan | Lộ trình chương, bảng phân chia, luồng liên hệ các phần, SVG LSM/R-tree và Bloom lookup |
| Part 1 – Physical Storage | Block/record, thẻ so sánh, allocation và công cụ tính blocking factor / spanned / unspanned |
| Part 2 – File Organization | Bảng Heap / Ordered / Hash và công thức từ tổng quan; có ghi chú thiếu bản chi tiết |
| Part 3 – Single-level Indexes | Primary / Clustering / Secondary, Dense / Sparse, Indirection, SVG gốc và công cụ tính chi phí |
| Part 4 – Multilevel Indexes | Luồng xây dựng / search, nhánh dừng, static / dynamic, fan-out và công cụ tính số tầng |
| Part 5 – Composite / Function-based | Bảng Employee, tương tác predicate trên sáu record, leftmost prefix, luồng UPPER và SQL |
| Part 6 – B-tree / B+-tree | Cây dựng từng bước, split, calculator order, equality/range search; separator theo max cây con trái |
| Part 7 – LSM-tree | SVG kiến trúc, lookup nhiều component, nhánh flush/merge và mô phỏng merge hai dãy nguồn |
| Part 8 – R-tree | Giữ sáu SVG về vùng bao, overlap và spatial search; không giả lập tọa độ bị thiếu |
| Part 9 – Hash / Bloom | Bucket có key được xác định, luồng lookup có hai nhánh, construction, lookup và xác suất false positive |
| Part 10 – Bitmap | Bảng dữ liệu và bit nguồn, phép AND/OR/NOT, công cụ cardinality và truy vấn trên bảy customer |
| Part 11 – Query Performance | SQL, thẻ partitioning/N+1, plan caching, semantic optimization, nhánh subquery và pipeline JOIN |
| Part 12 – Review | Bảng tổng hợp, dataset Review khôi phục có căn cứ, cây SSN và giải thích update/delete đã có trong chat |

## Đối chiếu nội dung và render

- Giữ đủ **168 bảng hoàn chỉnh từ nguồn**, đối chiếu nội dung từng hàng, kể cả hàng lặp. Tổng HTML tĩnh có 171 bảng, gồm bảng bitmap, dataset Review và bảng điều kiện công thức được phục hồi thêm.
- Giữ **42 code block hoàn chỉnh**, **201 công thức khối** và **11 SVG gốc**. Đối chiếu hình học, nhãn SVG; XML hợp lệ. Hai công thức có lời giải thích tiếng Việt dùng chữ HTML bên cạnh biến toán / bảng điều kiện để tránh thiếu glyph trong KaTeX; LaTeX nguồn giữ trong `data-source-latex`.
- Khôi phục các luồng, thẻ so sánh và nhánh song song bằng HTML/CSS/SVG theo theme. Icon/mũi tên trang trí không tạo khung Lightbox riêng.
- Có **16 widget, 11 loại mới**: blocking factor, single-level cost, multilevel cost, composite predicate, index tree, B+-tree order, LSM merge, Bloom construction/lookup, Bloom probability, bitmap size và bitmap query. Module chỉ nạp khi bài có widget; không thêm dependency hoặc backend.
- Cây được dựng lại từ chuỗi key và quy tắc của bài. B+-tree slide 78 khớp cả 17 trạng thái leaf và root cuối `[37]`; không khẳng định lấy lại mã widget ChatGPT gốc. Sơ đồ cây lược bỏ data pointers và ghi rõ điều đó.
- Dataset Review 15 record được ghép từ SSN tăng dần, thứ tự Name, nhóm Dept và bfr=2 trong cùng tin nhắn; đối chiếu anchor và các record ở câu update/delete. Căn cứ được ghi ngay dưới bảng.

## Kiểm tra

- `npm run scan`: 3 môn, 7 chương, 53 bài; riêng Chương 3.5 có 13 bài.
- `npm test`: **18 pass, 0 fail**. Sáu kiểm thử mới kiểm tra block/index cost, cây cân bằng và split theo nguồn, phân loại Bloom và kết quả Bitmap. Kiểm thử server cần quyền mở cổng HTTP local; chạy đầy đủ đã đạt.
- `node --check` các module mới/sửa và `git diff --check` đạt.
- Mở cả 13 bài trên SPA ở desktop và mobile 390 × 844: không tràn ngang toàn trang, không ảnh hỏng, không `.katex-error`; đủ 16 widget sẵn sàng. Lần duyệt cuối trên tab mới không có console error/warning.
- Thử control của cả 11 loại: oversized record; Primary/Clustering/Secondary; fan-out 1; composite predicate không có cột đầu; bước cuối B-tree/B+-tree và đổi order; merge đến hết; Bloom 5/13/9 và bộ lọc rỗng; cardinality 100; bỏ điều kiện Status làm COUNT đổi từ 2 sang 3.
- Kiểm tra Lightbox SVG R-tree và cây động, light/sepia/dark, Focus Mode. Sửa lỗi cây bị cắt ở mobile bằng cách giới hạn `min-width` trong khung bài, để SVG clone trong Lightbox vừa màn hình. Pomodoro tiếp tục đếm khi chuyển bài qua SPA; phiên thử đã đặt lại. Theme, viewport và Focus Mode đã khôi phục.

## Giới hạn nguồn còn lại

1. Không có tin nhắn Part 2 chi tiết; bài dùng mục tương ứng trong tổng quan.
2. Part 3 bị cắt trong bảng Concept cuối bài, Part 11 bị cắt trong khối CTE Case 3, Part 12 bị cắt tại Question 13. Giữ đoạn/hàng hoàn chỉnh, bỏ phần dang dở và ghi chú trực tiếp. Chưa có đầy đủ câu hỏi/đáp án 13–15.
3. Nguồn chỉ có khung quiz/checklist, thiếu câu hỏi/lựa chọn/lời giải hoặc từng mục. Không tạo quiz/checklist giả.
4. Một số hình chỉ có caption hoặc nhãn, thiếu node/dataset; Spatial Search thiếu tọa độ và các hình Borrow/Merge/update cây thiếu key. Giữ giải thích, bảng/SVG có sẵn và ghi giới hạn tại mục liên quan. Chưa khôi phục toàn bộ cây SSN/Name/Dept sau mỗi phép xóa hoặc cập nhật.
5. Biểu đồ cost plan thiếu giá trị từng plan; không dựng cột hoặc benchmark giả. Các số liệu mô phỏng chỉ biểu diễn mô hình và ví dụ của bài, không phải đo hiệu năng DBMS thực tế.
