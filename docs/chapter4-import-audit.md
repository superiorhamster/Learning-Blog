# Nhập Chương 4 và căn giữa mũi tên lưu đồ

Ngày kiểm tra: 15/12/2026.

**Cập nhật sau lần nhập:** thay đổi căn giữa mũi tên đã được hoàn tác theo yêu cầu. Xem [báo cáo rà soát Chương 4](chapter4-rendering-audit.md) để biết trạng thái hiện tại. Các số đo căn giữa bên dưới là kết quả lịch sử của lần nhập, không còn mô tả CSS hiện tại.

## Nội dung Chương 4

Đã đọc hai tin nhắn tóm tắt trong [Tóm tắt chương 4](https://chatgpt.com/c/6b1273a6-736c-83ec-8e8f-2639a946ca13):

- `8add7413-8679-40c2-a969-3d9dd5682a5c`: bản đầu, 2.436 ký tự, có lộ trình 8 nhóm và mạch tư duy ôn tập. Bỏ toàn bộ mục tạo/tải PDF.
- `d79153e4-0538-4828-a6ea-050f4608b62c`: bản chi tiết, công cụ trả tối đa 20.000 ký tự, dừng giữa bảng AI Serving ở mục 8.2. Đã hết cursor của thread; không có chat tóm tắt từng phần riêng được tham chiếu. Thử mở nguồn qua browser thấy Not Found / Log in, chưa lấy được phần cuối bằng đường dẫn web.

Không đọc PDF đính kèm, không nhập PDF hoặc nội dung từ PDF vào blog.

Thêm thư mục `content/03 - Data Engineering/05 - Other Research Issues/`, thứ tự chương 4, gồm **9 bài**:

| Bài | Phạm vi |
|---|---|
| Tổng quan | Lộ trình 13 phần của bản mới, trọng tâm ôn tập và cách gom thành 8 nhóm ở bản đầu |
| Part 1 | Modern Database Applications: đặc điểm, kiến trúc, Event-Driven, RAG, multi-workload |
| Part 2 | Workload Analysis: access pattern, consistency, latency, recovery, data model, polyglot persistence |
| Part 3 | Data Distribution: Partitioning, Replication và luồng định tuyến |
| Part 4 | Data Engineering Challenges: bốn áp lực, sáu thách thức, thuật ngữ |
| Part 5 | Reference Architecture: vai trò component và Cross-cutting Control Plane |
| Part 6 | Batch, CDC, Streaming và Delivery Semantics |
| Part 7 | Lakehouse, Medallion, Compute / Table Format / Storage |
| Part 8 | Data Products và bốn hàng AI Serving hoàn chỉnh còn đọc được |

Giữ đủ **21 bảng hoàn chỉnh** từ hai tin nhắn, đối chiếu từng hàng, kể cả số lần lặp. Bỏ hàng `Citation / …` dang dở. Mỗi bài có một H1, lead, heading nội dung và nguồn; source message cùng giới hạn được lưu trong `_import-source.json`.

Phục hồi luồng ôn tập, Event-Driven, RAG, định tuyến, CDC và Medallion bằng HTML/CSS/SVG trang trí có sẵn. Database song song trong RAG và các consumer Gold giữ quan hệ nhánh. Các lớp Lakehouse xếp theo vai trò; không dùng mũi tên làm chúng thành một quy trình thực thi. Reference Architecture chưa có đủ cạnh của hình gốc nên giữ các component thành nhóm độc lập với Control Plane xuyên suốt, không tự nối mọi khối thành một đường bắt buộc.

## Căn giữa mũi tên

Ảnh người dùng tương ứng với mục **1.3. Big Data Management (Slide 7)** trong Chương 2, Part 1. Mũi tên đã có SVG nhưng `.lesson-flow-arrow` dùng `margin: 8px 0` trong flex column nên nằm bên trái.

Sửa CSS dùng chung thành `align-self: center` và `margin: 8px auto`. Không thêm mũi tên vào nhóm so sánh, lớp kiến trúc hay nhánh song song. Quy tắc áp dụng cho **211 mũi tên sẵn có trong 21 bài** và **23 mũi tên trong Chương 4**.

Khi kiểm tra mobile phát hiện thêm lỗi Focus Mode: selector có `body[data-focus]` giữ grid hai cột `0 1fr`, thắng quy tắc mobile một cột; sidebar đã ra khỏi grid nên bài đọc bị đặt vào cột rộng 0. Sửa breakpoint ≤820px để workspace luôn một cột trong Focus Mode hoặc khi sidebar collapsed. Bố cục desktop giữ nguyên.

## Xác minh

- `npm run scan`: **3 môn, 8 chương, 62 bài**; Chương 4 có 9 bài và xuất hiện trong sidebar dạng thư mục / tệp.
- `npm test`: **18 pass, 0 fail**, gồm kiểm thử HTTP local; `git diff --check` đạt.
- SVG XML hợp lệ, không marker import, sandbox link hay đường dẫn PDF trong bài. Không thêm dependency, backend hoặc widget tương tác giả.
- Mở **33 bài** gồm 24 bài Chương 1–2 và 9 bài mới, trên desktop và mobile **390 × 844**. **234/234 mũi tên** có tâm trùng tâm khối cha, sai lệch đo được 0px; không tràn ngang toàn trang, không lỗi KaTeX hoặc console. Bảng rộng cuộn trong khung riêng.
- Cả 9 bài Chương 4 có TOC; icon/mũi tên không bị bọc thành diagram Lightbox. Xem trực tiếp lưu đồ trong ảnh và Medallion trên light / sepia / dark.
- Kiểm tra Focus Mode mobile trên 9 bài mới và bài trong ảnh: cột bài đọc rộng 335px, mũi tên vẫn chính giữa. Đã trả theme light, tắt Focus Mode và khôi phục viewport.
- Pomodoro giữ trạng thái đang chạy khi chuyển Part 7 → Part 6 qua SPA; đã đặt lại phiên thử. Không đổi JS của shell, Pomodoro hoặc Music.

## Phần chưa đủ nguồn

Part 8 mới có nội dung đến giữa mục 8.2; Part 9–13 chỉ có tên và số slide trong lộ trình. Chưa có đủ nội dung Engineering Solutions, Technology Selection, Prototype to Production, Other Research Issues và Review Questions để tạo bài chi tiết. Không suy đoán câu hỏi / đáp án hoặc dùng PDF bù phần thiếu. Giới hạn được ghi rõ trong tổng quan và Part 8.
