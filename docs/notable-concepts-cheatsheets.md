# Notable Concepts theo dạng bài

Năm chương Data Engineering giữ 79 mục kiến thức của bản trước cùng 89 hướng dẫn tổng quát, tổng cộng 168 mục trên 96 trang A4. Chương 1, 2, 3, 3.5 và 4 lần lượt có 23, 15, 19, 25 và 14 trang. Mỗi bài có nút tải PDF riêng được tạo từ cùng nội dung và CSS với web.

Mỗi hướng dẫn gồm nhận diện, dữ kiện/nguyên tắc, công thức nếu có, quy trình giải, các trường hợp và cách kiểm kết quả. Ký hiệu có định nghĩa, công thức có điều kiện. Nội dung không đưa bộ số mẫu hoặc đáp án từng câu. Phần kiến thức giữ định nghĩa, bảng phân loại/so sánh, công thức và các điểm dễ nhầm. Trước các hướng dẫn liên quan là trang kiến thức của cùng chủ đề, được ghi rõ “Kiến thức” và “Dạng bài” ở tiêu đề trang.

Phần trái chiếm 50% bề rộng hữu dụng. Phần phải có nền trắng và dòng kẻ xám trung tính dành cho ghi tay. Chữ nội dung 11px. Trên mobile, vùng ghi tay xếp dưới phần kiến thức. Các phần dài có trang riêng.

## Nguồn và cấu trúc

- `scripts/notable-concepts.mjs` giữ metadata chương và cách chia trang.
- `scripts/notable/{design,warehouse,processing,indexing,applications}.mjs` chứa các hướng dẫn theo chương.
- `scripts/notable/knowledge.mjs` giữ các thẻ kiến thức khôi phục từ bản trước. Các ví dụ có bộ số hay đáp án cụ thể được chuyển thành công thức hoặc kết luận lý thuyết.
- `scripts/notable/guide.mjs` dựng các trường có ngữ nghĩa và các bước giải có thứ tự.
- `scripts/notable/coverage.mjs` ghi 73 nhóm yêu cầu đã đối chiếu trong slide với ID các phương pháp. Bản đọc tại [bảng đối chiếu](notable-concepts-coverage.md).
- `scripts/build-notable.mjs` xuất HTML, metadata và PDF. `assets/css/notable.css` cùng font DejaVu áp dụng ở cả hai nơi.

Số slide ở mỗi thẻ dùng để tra nguồn. Số câu chỉ nằm trong bảng rà soát nội bộ. Bản Notable Concepts gốc Chương 1 vẫn được giữ ở `_notable-original.html`, không nối vào cheatsheet mới.

## Cập nhật

1. Sửa riêng module kiến thức hoặc phương pháp, ghi ID ổn định và đối chiếu coverage. Khi sửa dạng bài, giữ nguyên lớp kiến thức đang có.
2. Chạy `npm run build:notable`. Cần Chromium và Poppler `pdfinfo` tại máy dựng. Không có dependency mới ở runtime. `-- --html-only` không tạo lại PDF và sẽ làm kiểm thử hash báo lỗi nếu PDF cũ.
3. Nếu nội dung tràn, tách topic hoặc điều chỉnh `singlePageTopics` hoặc `twoKnowledgeCards`. Không giảm cỡ chữ. Build chỉ xuất PDF sau khi kiểm font, chiều ngang, vùng ghi tay, chân trang và số trang.
4. Chạy `npm run scan`, `npm test`, kiểm tra cú pháp và whitespace.
5. Xem bản raster PDF và mở qua SPA. Kiểm đủ nội dung, công thức, TOC, desktop/mobile, theme, Focus Mode và các tệp tải.

Triển khai cả `output/pdf/` và tài nguyên font cùng website. Người học tải PDF tĩnh, không cần Chromium hay backend. [Báo cáo xác minh](notable-concepts-audit.md) ghi kết quả và phạm vi kiểm tra.
