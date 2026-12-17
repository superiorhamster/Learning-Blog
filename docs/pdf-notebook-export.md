# Xuất sổ tay PDF

StudyBlog có nút xuất cạnh từng Part, Chương và Môn. Chọn nút, tùy chọn kèm slide và mở bản xem trước; khi chuẩn bị xong, nhấn **In / Lưu thành PDF**, rồi chọn **Lưu thành PDF** trong hộp thoại trình duyệt. Có thể bật in đồ họa nền để giữ màu các khối.

Bản in có bìa, mục lục theo chương/Part, ngắt trang, số trang nếu trình duyệt hỗ trợ, nội dung bài, bảng, công thức, hình và sơ đồ. Widget được khởi tạo trong cửa sổ riêng bằng dữ liệu mặc định; bản đang học không bị sửa. Các trang slide đã xác định được đặt ngay sau bài tương ứng. Nếu một trang thuộc nhiều bài, trang đó có thể xuất hiện nhiều lần. Ảnh slide là ảnh raster 1600 px nên chữ trong ảnh không chọn được.

## Tài nguyên và giới hạn

- `slides/slide-export-index.json` liên kết ID bài với nguồn, số slide, trang PDF và ảnh tĩnh. Data Engineering dùng dải trang từ lộ trình học; ánh xạ số in sang trang PDF dựa trên nhãn cuối trang trích bằng `pdftotext` và một số trang đối chiếu trực quan. Những nhãn thiếu hoặc mơ hồ nằm trong `missing`; đây không phải xác nhận thủ công từng trang. Deep Learning dùng file và phạm vi trang trong `_import-source.json` của các chương. Bài tổng quan Data Engineering và một số bài không có phạm vi đã xác nhận sẽ được cảnh báo.
- Các file PDF và ảnh nằm dưới `slides/`; ảnh được tạo bằng `pdftoppm` tại bước chuẩn bị tài nguyên, không tải thư viện PDF lúc chạy. Cần triển khai cả `slides/` cùng trang web; tổng dung lượng ảnh khoảng 199 MB. Những tài liệu này sẽ có thể truy cập qua website tĩnh khi triển khai.
- Các môn khác hoặc bài thêm mới cần bổ sung ánh xạ vào index và ảnh tương ứng; hệ thống cảnh báo nếu chưa có. Không sửa `data/content-manifest.json` bằng tay.
- Trang in cần kết nối để tải Mermaid, draw.io, Highlight.js hoặc KaTeX khi bài sử dụng các thư viện này. Ảnh, sơ đồ, công thức hoặc font không tải được sẽ có cảnh báo. Số trang và phân trang phụ thuộc trình duyệt. Bản có nhiều slide cần nhiều bộ nhớ và thời gian hơn.

## Kiểm tra

Chạy `npm run scan`, `npm test` và `node --check` cho các module sửa đổi. Đã kiểm tra trên trình duyệt: một Part có hình và slide, Chương 4 có 9 bài và cảnh báo, toàn bộ 57 bài Data Engineering không kèm slide, Part Deep Learning có 16 slide, cùng bài có widget và KaTeX. Hộp thoại in của môi trường trình duyệt tự động không thể được xác minh đến bước lưu file; cần kiểm tra một file PDF thực tế trong trình duyệt người dùng, nhất là phân trang và bảng rộng.
