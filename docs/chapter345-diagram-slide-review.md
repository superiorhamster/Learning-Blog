# Đối chiếu sơ đồ Chương 3, 3.5 và 4 với slide

Ngày 15/12/2026. Người dùng yêu cầu đối chiếu slide để sửa các sơ đồ thể hiện sai. Đã lập bản xem tổng quan các trang của ba bộ slide trong `slides/`, kiểm kê các luồng và sơ đồ HTML hiện có, và xem độ phân giải cao các hình được sửa dưới đây. Các tóm tắt và ví dụ riêng trong chat không nhất thiết là hình nguyên bản của slide; không mặc định mọi ví dụ bổ trợ đều phải trùng hình slide.

| Bài | Slide | Kết quả |
|---|---:|---|
| Chương 3 · Tổng quan và Part 6 | 82 | Thay sơ đồ tuần tự bằng Hadoop Stack gốc: YARN là vùng cạnh các lớp, HBase và Hive/MapReduce không phải các bước nối tiếp. |
| Chương 3 · Part 8 | 99 | Thay bản rút gọn thiếu Reduce bằng hình gốc: nhiều Map task phân phối cặp theo key tới các nhóm và Reduce task. |
| Chương 3 · Tổng quan và Part 9 | 116 | Thay hình rút gọn bằng kiến trúc Spark gốc có các đường hai chiều giữa SparkContext, Cluster Manager và Worker. |
| Chương 3.5 · Part 8 | 86 | Khôi phục hình R-tree gốc cùng vùng bao và cây R1–R19; bỏ ghi chú hình chưa có trong bản đọc chat. |
| Chương 4 · Part 5 | 12 | Bổ sung hình gốc Reference Architecture, ba nhóm serving và control plane; giữ thẻ giải thích. |
| Chương 4 · Part 8 | 15 | Bổ sung hình sáu serving path và đường nối từ Data Products; giữ bảng chat và ghi chú phần chat bị cắt. |

Các hình được xuất thành 6 PNG để bảo toàn đường nối, nhãn và chú giải; bài dùng Lightbox hiện có. Không thêm PDF vào nội dung bài. Các sơ đồ khác được kiểm kê và xem tổng quan, nhưng không khẳng định đã đối chiếu chi tiết từng cạnh hoặc mọi giá trị của tất cả sơ đồ. Những đoạn chat bị cắt, quiz và ví dụ chưa đủ dữ liệu vẫn theo các ghi chú nhập trước; không suy đoán nội dung còn thiếu.

## Kiểm tra

- Giữ các hàng bảng, heading, code block trước sửa trong cả bảy bài; đã lưu bản đối chiếu trước sửa trong vùng tạm.
- `npm run scan`: 3 môn, 8 chương, 62 bài; `npm test`: 20/20 đạt; `git diff --check` đạt.
- Mở các bài đã sửa qua SPA, kiểm tra tải ảnh và Lightbox; kiểm tra đại diện mobile 390 × 844, không tràn trang, phóng to 125%. Console phiên kiểm tra không có error/warning. Viewport được khôi phục.
- Việc đối chiếu lần này là kiểm tra theo những sơ đồ xác định được trong slide; cần tiếp tục rà soát riêng những widget ChatGPT có dữ liệu nguồn bị cắt và hình không có bản gốc tương ứng.
