# Rà soát render toàn bộ Chương 3.5

Ngày kiểm tra: 15/12/2026. Đây là lượt rà soát sau [lần nhập ban đầu](chapter35-import-audit.md).

## Nguồn và phạm vi

Đọc lại cả hai trang của [Tóm tắt chương 3.5](https://chatgpt.com/c/6b20ba03-5190-83ec-96d7-549573b78aa7), gồm tổng quan và từng Part. Đối chiếu HTML hiện có trước khi sửa; không chạy lại importer cũ để ghi đè các sơ đồ / widget đã phục hồi. Không đọc, nhập hay trích nội dung PDF.

Rà soát đủ 13 bài; sửa **70 vùng trong 12 bài**. Part 2 giữ nguyên bảng File Organization và ghi chú thiếu bản tóm tắt chi tiết. Source message của từng bài và trạng thái cắt tin nhắn vẫn nằm trong `_import-source.json`.

| Bài | Vùng sửa | Desktop / mobile |
|---|---:|---|
| Tổng quan Chương 3.5 – Indexing & Query Performance | 4 | Đã kiểm tra |
| Part 1 – Physical Storage & Record Organization | 3 | Đã kiểm tra |
| Part 2 – File Organization | 0 | Đã kiểm tra |
| Part 3 – Single-level Ordered Indexes | 8 | Đã kiểm tra |
| Part 4 – Multilevel Indexes | 3 | Đã kiểm tra |
| Part 5 – Composite & Function-based Indexes | 2 | Đã kiểm tra |
| Part 6 – B-tree & B+-tree | 11 | Đã kiểm tra |
| Part 7 – Log-Structured Merge-Tree (LSM-tree) | 6 | Đã kiểm tra |
| Part 8 – R-tree | 7 | Đã kiểm tra |
| Part 9 – Hash Index & Bloom Filter | 5 | Đã kiểm tra |
| Part 10 – Bitmap Index | 9 | Đã kiểm tra |
| Part 11 – Query Performance Improvement | 6 | Đã kiểm tra |
| Part 12 – Summary & Review Questions | 6 | Đã kiểm tra |

## Những phần được sửa

- **Tổng quan / Physical Storage:** bổ sung nội dung nhóm Index Structures, luồng Primary / Multilevel Index, bảng Bitmap từ dữ liệu đầy đủ ở Part 10; phân biệt chiều Read vào Buffer và Write xuống Disk. Caption hình thiếu dữ liệu được đổi thành ghi chú rõ ràng.
- **Single / Multilevel Index:** dựng biểu đồ Search Cost từ lời giải trong chat, biểu đồ phân tích `2 + 4 + 240 = 246`, so sánh tìm record đầu tiên / nhóm 240 records, số liệu `11 → 4` block accesses. Có bảng số liệu, đơn vị và thang đo ngay trong SVG để Lightbox tự giải thích được. So sánh các ví dụ độc lập có ghi điều kiện và giới hạn; không coi đó là benchmark cùng workload.
- **Composite / Function-based:** gom ba loại Index về một nhóm so sánh; phục hồi biểu đồ Income `[11000,18000,22000,12000]` từ bảng nguồn, gắn nhãn E2/E3 thỏa điều kiện thay vì chỉ dựa vào màu.
- **B-tree / B+-tree:** thể hiện vai trò các slot Tree/Data Pointer, nhóm thống kê cây cuối, luồng Range Search theo các leaf thật; liên kết phần “kết quả cuối” với mô phỏng. Hình Borrow thiếu node được tách thành quy trình và phần nhãn nguồn chưa đầy đủ; không tự điền key còn thiếu.
- **LSM-tree:** khôi phục so sánh chiến lược ghi, trạng thái trước/sau lần flush đầu, tombstone / merge, sáu nhóm cải tiến và thẻ so sánh với B+-tree. Bỏ nhãn rời, trạng thái trùng và ký hiệu `~~` không render.
- **R-tree:** giữ nguyên sáu SVG đầy đủ; đặt các hình đối chiếu vào hai cột và xếp lại trên mobile. Ghi rõ các hình vùng R1–R7 / Tree Structure / tọa độ còn thiếu; mô tả nguyên lý mở rộng MBR bằng luồng vai trò.
- **Bloom / Bitmap:** phục hồi ba nhánh hash, tỷ lệ bit 0/1, thẻ xác suất, so sánh số Disk components, bảng chân trị và dãy bit có vị trí record. Luồng Sales giữ OR giữa Cash/Card rồi AND với Region/Product theo đúng SQL, không giả tạo bitmap hoặc COUNT khi không có dataset Sales.
- **Query Performance / Review:** sửa nhãn subquery lặp và thiếu tiêu đề hai nhóm; vẽ hai cây JOIN theo đúng `(A JOIN B) JOIN C` / `A JOIN (B JOIN C)`. Gom thẻ N+1, phân nhóm năm thành phần cost, thêm nhãn Block Anchor và biểu đồ phân bố 15 câu Review. Luồng Deletion có nhánh No/Yes và nhánh Borrow/Merge độc lập, không diễn đạt Borrow rồi luôn Merge.

Tổng sau sửa: **184 bảng HTML tĩnh, 22 SVG có ý nghĩa và 16 widget**. Có 9 biểu đồ số liệu và 2 cây JOIN mới dựng từ thông tin đầy đủ; không khẳng định đây là mã hoặc hình gốc của widget ChatGPT.

## Bảo toàn nội dung

- Đối chiếu từng hàng và cả số lần lặp: **168 bảng hoàn chỉnh từ chat**, không mất bảng nào. Toàn bộ nội dung của **171 bảng trước lượt rà soát** vẫn còn; nhãn Anchor mới được loại khỏi phép so sánh giá trị cũ.
- Giữ đủ **42 code block hoàn chỉnh**, **201 công thức khối** và **11 SVG nguồn**, gồm nhãn và hình học. SVG/XML sau sửa hợp lệ. Hai công thức tiếng Việt trình bày bằng HTML giữ LaTeX nguồn trong `data-source-latex` như trước.
- Không còn marker import, token tạm, `unavailable` hoặc trạng thái SQL dang dở trong nội dung hiển thị. Một H1/bài; widget không trở thành icon Lightbox.

## Xác minh

- `npm run scan`: 3 môn, 7 chương, 53 bài; Chương 3.5 vẫn 13 bài.
- `npm test`: **18 pass, 0 fail**, gồm kiểm thử server HTTP local với quyền mở cổng. Không thay thuật toán/widget JS trong lượt sửa này.
- `git diff --check` đạt; đối chiếu XML và nội dung trước/sau bằng script kiểm kê cục bộ.
- Mở đủ **13 bài ở desktop và mobile 390 × 844** qua SPA: không tràn ngang toàn trang, không cắt nhãn SVG, không `.katex-error`, đủ **16/16 widget** khởi tạo. Console không có error/warning.
- Xem trực tiếp biểu đồ cost, cây JOIN, dãy bit và nhánh Deletion; kiểm tra light / sepia / dark, Focus Mode, Lightbox và zoom 125%. Bảng số liệu mở/đóng được qua native details. Thử Bitmap: bỏ single, chỉ còn divorced trả COUNT 0; LSM merge đến hết trả `[5,10,12,20,25,30,40,50]`.
- Pomodoro tiếp tục đếm khi chuyển Part 3 → Part 7, trạng thái vẫn “Tạm dừng”; đã đặt lại phiên thử về 30:00. Theme light, Focus Mode tắt và viewport đã khôi phục. Manifest hiện không có track nhạc nên không thử phát nhạc; không thay player/shell.

## Các giới hạn chưa thể khôi phục từ chat

- Part 2 chưa có tin nhắn chi tiết; Part 3, 11, 12 bị cắt ở giới hạn 20.000 ký tự của công cụ đọc. Không bịa phần cuối hoặc dùng PDF bù nội dung.
- Quiz/checklist không có đủ câu hỏi, lựa chọn, lời giải / từng mục. Spatial Search thiếu tọa độ đối tượng; một số cây Borrow/Merge/update/delete thiếu node và key; chưa có đủ câu 13–15. Giữ ghi chú ngay trong bài.
- Biểu đồ cost Plan A/B/C thiếu giá trị và một số caption không có hình / dataset. Chỉ phục hồi hình có dữ liệu xác định được từ code, bảng, công thức hoặc mô tả hoàn chỉnh trong cùng chat. Các biểu đồ mới ghi căn cứ và không dùng dữ liệu giả.
