# Biên tập cheatsheet theo dạng bài

Cả năm Notable Concepts và PDF hiện giữ 79 mục kiến thức trước đó cùng 89 hướng dẫn tổng quát theo dạng bài. Mỗi hướng dẫn có dấu hiệu nhận biết, dữ kiện/nguyên tắc, công thức kèm điều kiện, quy trình có thứ tự, các nhánh xử lý và cách kiểm kết quả. Không giữ lời giải, tên hay bộ số của bài cụ thể làm nội dung tra cứu.

| Chương | Kiến thức | Dạng bài | Trang A4 | Nội dung |
|---|---|---|---|---|
| 1 | 15 | 25 | 23 | Nền tảng, ER/EER, mapping/reverse mapping, toàn vẹn, FD/keys/covers, chuẩn hóa, phân rã, điểm trọng số và tối ưu. |
| 2 | 15 | 14 | 15 | Kiến trúc, grain, star, measures, phương pháp DW, conformed dimensions, SCD, OLAP, factless, ranking, mining và pipeline. |
| 3 | 16 | 16 | 19 | Workload, mô hình xử lý, Lambda/Kappa, tải, index/pruning/amplification, data models, HDFS/YARN, MapReduce, Spark và delivery. |
| 3.5 | 18 | 20 | 25 | Record/file/index costs, composite, B/B+ search/insert/delete/update/capacity, LSM, R-tree, hash, Bloom, bitmap và SQL. |
| 4 | 15 | 14 | 14 | Phân tích ứng dụng/yêu cầu, phân phối, serving, nguyên nhân/giải pháp, kiến trúc, CDC/windows, Lakehouse, chất lượng, RAG và vận hành. |

## Nguồn và đối chiếu

Dùng bài HTML của dự án và năm bộ slide gốc trong `slides/`. Bảng [notable-concepts-coverage.md](notable-concepts-coverage.md) nối 73 nhóm bài tập, ví dụ, Case Study và Review với phương pháp. Số trang PDF và số in trên slide Chương 1 khác nhau ở phần cuối, bảng dùng số in trên slide.

Đã khôi phục riêng lớp kiến thức cũ trong `scripts/notable/knowledge.mjs`, gồm các bảng so sánh, phân loại, định nghĩa và công thức. Các trang kiến thức đứng trước nhóm phương pháp liên quan. Cả hai lớp được xuất đầy đủ trên web và PDF. Các ví dụ TEACH, các tập FD, SSN/Name/Dept, Paris, Word Count và bộ số I/O được thay bằng phương pháp và điều kiện áp dụng. Tệp gốc Chương 1 được giữ riêng làm bản lưu, không xuất hiện trong cheatsheet hoặc PDF.

Các dạng thiết kế và tự luận dùng chuỗi phân tích yêu cầu, xác định nguyên nhân, lựa chọn cơ chế/công nghệ, đánh đổi và tiêu chí kiểm. Các công thức định lượng bổ trợ chỉ áp dụng khi có dữ kiện và giả định cần thiết. Phần chat Chương 4 vẫn bị cắt nhưng các hướng dẫn cuối chương lấy trực tiếp từ slide gốc.

## Điều kiện quan trọng đã giữ

- Tìm một khóa và mọi khóa có thủ tục khác nhau. Kiểm tính tối tiểu bằng bao đóng sau bỏ từng cột. Minimal cover phân biệt bỏ cột LHS với bỏ cả FD.
- Chuẩn hóa xét mọi candidate key. 3NF synthesis thêm bảng chứa khóa nếu cần. BCNF có thể mất FD. Kiểm lossless nhị phân, chase nhiều bảng và bảo toàn FD là các phép kiểm riêng.
- Tổng hợp ratio dùng tổng thành phần. SCD tra bằng natural key và event time, giữ nhất quán biên thời gian. Factless dùng cùng grain khi tìm sự kiện thiếu.
- HDFS cộng ceil theo từng file. Map task phụ thuộc InputSplit. Combiner phải giữ state đúng với 0 hoặc nhiều lần chạy. Update output là kết quả mới của dòng thay đổi.
- Cost index ghi rõ sparse/dense, pointer size, nhóm liên tiếp hay rải rác, đọc đầu nhóm/cả nhóm và cache. Một index block lạnh vẫn cần đọc dù log₂1 bằng 0.
- B+ dùng max trái theo slide, leaf split copy separator, B-tree promote median. Delete phân biệt leaf/internal, borrow/merge và sửa separator ở ancestor.
- Bloom giữ riêng mô hình slide và mô hình hash độc lập. False positive được ghi xấp xỉ. R-tree cần refinement sau MBR, bitmap NOT cần semantics NULL và bỏ bit padding.
- Granularity dùng grain mịn/thô đúng nghĩa trong nội dung, không thêm chú thích về lỗi slide.

## Xác minh

Build tạo cùng HTML/CSS/font cho web/PDF, kiểm sau khi font sẵn sàng. Tất cả nội dung nằm bên trái, vùng ghi tay trắng và dòng xám nằm bên phải, tỷ lệ 50–50, chữ thường 11px. Các topic dài được tách trang thay vì thu nhỏ chữ.

Đã chạy scan, kiểm tra cú pháp các module, kiểm whitespace và 40/40 kiểm thử dự án. Kiểm thử nội dung nối coverage với guide IDs và các trường cần thiết. Một kiểm thử riêng giữ đủ 79 thẻ kiến thức từ cả năm chương, xác nhận có bảng tra cứu và lớp phương pháp vẫn tồn tại song song. Kiểm thử thuật toán dùng tập FD, record sizes và nhiều thứ tự chèn B/B+ khác với dữ liệu slide để kiểm fixed point, minimality, rounding, occupancy, separator, chiều sâu và tính bảo toàn entries.

Đã mở cả năm bài qua SPA tại localhost trên desktop 1440px và mobile 390px. TOC đủ, font 11px, không tràn ngang. Thử ba theme và Focus Mode tại Chương 3.5, kiểm Pomodoro tiếp tục qua chuyển bài và reset phiên thử. Console không báo lỗi. Đã tải từ cả năm nút và đối chiếu SHA-256 với từng PDF mới.

Đã raster và xem đủ 96 trang PDF, gồm các trang công thức, các trang dài nhất và các trang tách riêng. Đối chiếu văn bản trích xuất xác nhận đủ 168 tiêu đề và 168 tham chiếu trên đúng trang dự kiến, không lặp hoặc bỏ hướng dẫn. Không thấy nội dung bị cắt, chồng footer hay lấn sang vùng ghi tay.
