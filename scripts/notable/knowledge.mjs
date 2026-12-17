// Authored exam references, from the lessons and original decks (not official answers).
// Each card names its source lesson and slide range; HTML is trusted repository content.
const card = (title, lesson, slides, html) => ({ title, lesson, slides, html });
const table = (heads, rows) => `<table><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const eq = text => `<p class="notable-formula">${text}</p>`;
const trap = text => `<p class="notable-trap"><b>Dễ nhầm</b> ${text}</p>`;

const notableChapters = [
  {
    number: '1', slug: 'database-design', dir: '01 - Database Design', file: '11-notable-concepts.html',
    title: 'Database Design', subtitle: 'Từ ER/EER đến khóa, chuẩn hóa và thiết kế vật lý',
    pages: [
      { title: 'Mô hình & ánh xạ', columns: [
        [
          card('Nền tảng & ba mức lược đồ', 'database-fundamentals', '4–36',
            table(['Khái niệm', 'Nhớ nhanh'], [['Data model', 'Structures + Operators + Integrity rules'], ['Database / DBMS', 'Dữ liệu / phần mềm quản lý dữ liệu'], ['External', 'Nhiều góc nhìn của người dùng'], ['Conceptual', 'Lược đồ logic chung'], ['Internal', 'Cách lưu trữ vật lý']]) +
            '<p><b>Logical independence:</b> đổi conceptual mà không buộc đổi external. <b>Physical independence:</b> đổi internal mà không buộc đổi conceptual.</p>' + trap('DBMS kiểm soát dư thừa; không xóa bỏ mọi dư thừa. Metadata mô tả dữ liệu, không phải một tầng DIKW.')),
          card('Quy trình thiết kế', 'database-design-process', '37–59',
            '<p><b>Requirements → Conceptual (+ transaction design) → chọn DBMS → Logical → Physical → Implementation & tuning.</b></p>' +
            table(['Thiết kế', 'Kết quả'], [['Conceptual', 'Entity, attribute, relationship; độc lập DBMS'], ['Logical', 'Relations, PK/FK; theo mô hình đích'], ['Physical', 'File, index, partition; theo workload']]) +
            '<p><b>Centralized:</b> hợp nhất requirements rồi thiết kế. <b>View integration:</b> thiết kế từng view rồi hợp nhất schema.</p>'),
          card('ER: định danh & ràng buộc', 'er-eer-modeling', '60–109',
            list(['<b>Entity / type / set:</b> một đối tượng / định nghĩa / tập đối tượng.', '<b>Degree:</b> số vai trò tham gia; <b>cardinality:</b> giới hạn tối đa; <b>participation:</b> có bắt buộc tham gia không.', '<b>Total:</b> min ≥ 1, đường đôi. <b>Partial:</b> min = 0, đường đơn.', '<b>Weak entity:</b> phụ thuộc định danh vào owner; total trong identifying relationship.']) +
            eq('PK<sub>weak</sub> = PK<sub>owner</sub> ∪ PartialKey') + trap('Phụ thuộc tồn tại chưa đủ để kết luận weak entity. Simple attribute không đồng nghĩa single-valued.')),
        ],
        [
          card('EER: hai trục độc lập', 'er-eer-modeling', '60–109',
            table(['Ràng buộc', 'Ý nghĩa'], [['Disjoint / Overlap', 'Thuộc tối đa một / có thể nhiều subclass'], ['Total / Partial', 'Mọi / không nhất thiết mọi superclass entity vào subclass'], ['Specialization', 'Top-down: superclass → subclasses'], ['Generalization', 'Bottom-up: subclasses → superclass']]) +
            '<p><b>Fan trap:</b> đường nối mơ hồ qua nhiều nhánh 1:N. <b>Chasm trap:</b> đường nối bị đứt do quan hệ tùy chọn.</p>' + trap('Disjoint không kéo theo Total. Category (union type) khác shared subclass (intersection).')),
          card('Keys & integrity', 'relational-data-model', '110–130',
            list(['<b>Superkey:</b> xác định duy nhất tuple. <b>Candidate key:</b> superkey tối tiểu theo bao hàm.', '<b>PK:</b> candidate key được chọn. <b>Prime:</b> thuộc ít nhất một candidate key.', '<b>Entity integrity:</b> PK không NULL. <b>Referential integrity:</b> FK tham chiếu khóa hợp lệ, hoặc NULL nếu được phép.', '<b>Relation:</b> tập tuple; không có thứ tự, không trùng tuple trong mô hình quan hệ.']) +
            trap('Minimal không có nghĩa là ít thuộc tính nhất trong mọi khóa. NULL khác 0, chuỗi rỗng và FALSE.')),
          card('ER → Relational: đặt FK ở đâu?', 'data-model-mapping', '131–194',
            table(['Cấu trúc', 'Cách ánh xạ'], [['1:N', 'PK phía 1 → FK phía N'], ['1:1', 'FK + UNIQUE; ưu tiên phía total'], ['M:N', 'Bảng nối; giữ relationship attributes'], ['Weak', 'Owner PK + partial key'], ['Multivalued', 'Bảng riêng: owner key + value'], ['N-ary', 'Bảng chứa FK; PK theo cardinality']]) +
            '<p><b>Subclass:</b> superclass + subclasses dùng được mọi kiểu; subclasses-only cần total; một type flag dùng cho disjoint; nhiều flags hỗ trợ overlap.</p>' + trap('PK của quan hệ N-ary không mặc định gồm toàn bộ FK.')),
        ],
      ] },
      { title: 'Phụ thuộc hàm & giải bài', columns: [
        [
          card('FD & Armstrong', 'functional-dependencies', '210–217',
            eq('X → Y ⇔ cùng X bắt buộc cùng Y') +
            table(['Quy tắc', 'Suy diễn'], [['Reflexivity', 'Y ⊆ X ⇒ X → Y'], ['Augmentation', 'X → Y ⇒ XZ → YZ'], ['Transitivity', 'X → Y, Y → Z ⇒ X → Z'], ['Union / Decomposition', 'X → YZ ⇔ X → Y và X → Z']]) +
            trap('FD phải đúng với mọi trạng thái hợp lệ theo semantics. Một bảng mẫu chỉ có thể bác bỏ FD bằng phản ví dụ, không chứng minh FD luôn đúng.')),
          card('Bao đóng, khóa & phủ tối tiểu', 'functional-dependencies', '218–254',
            '<p><b>X⁺:</b> khởi tạo X; lặp mọi U → V với U ⊆ X⁺, thêm V; dừng khi không đổi. <b>F⁺:</b> tất cả FD suy ra từ F.</p>' +
            eq('X là superkey ⇔ X⁺ = R; X → Y ∈ F⁺ ⇔ Y ⊆ X⁺') +
            '<p><b>Tìm một candidate key:</b> bắt đầu K = R; chỉ bỏ A khỏi K nếu (K − {A})⁺ = R; tiếp tục đến tối tiểu.</p><p><b>Minimal cover:</b> tách RHS đơn → rút LHS → bỏ FD dư. Với X → A: B ∈ X dư nếu A ∈ (X − {B})⁺ theo F hiện tại; FD dư nếu A ∈ X⁺ theo F đã bỏ FD ấy.</p>' + trap('Phủ tối tiểu có thể không duy nhất. X⁺ là tập thuộc tính; F⁺ là tập FD.')),
          card('Nhận diện normal form', 'normalization-decomposition', '255–297',
            table(['Dạng', 'Điều kiện kiểm tra'], [['1NF', 'Giá trị nguyên tử theo miền, không nhóm lặp'], ['2NF', '1NF; non-prime không phụ thuộc một phần vào candidate key'], ['3NF', 'Với FD X → A không tầm thường: X là superkey hoặc A là prime'], ['BCNF', 'Mọi determinant của FD không tầm thường đều là superkey']]) +
            trap('Xét mọi candidate key. Khi đã 1NF và MỌI candidate key đều đơn thì không có partial dependency trên khóa ghép. Chỉ có một PK đơn chưa đủ kết luận 2NF. BCNF mạnh hơn 3NF.')),
        ],
        [
          card('Decomposition: hai tiêu chí riêng', 'normalization-decomposition', '255–297',
            '<p><b>Bảo toàn thuộc tính:</b> hợp các Rᵢ phải bằng R. <b>Lossless join:</b> chiếu rồi JOIN khôi phục đúng mọi relation hợp lệ theo F; không sinh spurious tuples.</p>' +
            eq('R → R₁, R₂ lossless ⇔ (R₁ ∩ R₂) → R₁ hoặc → R₂ trong F⁺') +
            '<p><b>Dependency preservation:</b> hợp các FD chiếu lên các relation con suy ra được F; kiểm tra ràng buộc không cần JOIN.</p><p><b>BCNF split:</b> với FD X → Y vi phạm, tách X ∪ Y và R − (Y − X); lặp. Lossless nhưng có thể mất bảo toàn FD.</p><p><b>3NF synthesis:</b> từ minimal cover; tạo bảng theo determinant, bỏ bảng bị chứa; thêm một candidate-key relation nếu chưa có bảng chứa khóa.</p>'),
          card('Chất lượng thiết kế & anomalies', 'database-design-guidelines', '195–209, 340',
            list(['<b>4 hướng dẫn:</b> semantics rõ; ít dư thừa; ít NULL; tránh spurious tuples.', '<b>Insert:</b> không thêm được một sự kiện độc lập. <b>Delete:</b> xóa một sự kiện mất luôn sự kiện khác. <b>Update:</b> một thông tin phải sửa nhiều tuple.', '<b>Lossy decomposition:</b> JOIN sinh tổ hợp không có trong dữ liệu gốc; đủ tất cả cột chưa bảo đảm lossless.']) +
            '<p><b>Ví dụ:</b> ghép phòng vào từng nhân viên làm lặp tên phòng, mất thông tin khi xóa người cuối và khó tạo phòng trống. Tách phòng theo Dno. Với thuộc tính hiếm, cân nhắc bảng riêng vì NULL làm phép so sánh trả UNKNOWN và COUNT(cột) bỏ qua dòng NULL.</p>'),
          card('Physical design: chốt bài tự luận', 'physical-design-optimization', '298–319',
            table(['Quyết định', 'Đánh đổi phải nêu'], [['Index', 'Đọc nhanh hơn ↔ thêm dung lượng & chi phí ghi'], ['Partition', 'Pruning/locality ↔ skew & vận hành'], ['Denormalize', 'Ít JOIN ↔ dư thừa & đồng bộ'], ['Materialize', 'Truy vấn nhanh ↔ refresh & dữ liệu trễ']]) +
            '<p><b>3 mục tiêu:</b> response time ↓, space utilization tốt, transaction throughput ↑. Bắt đầu từ workload, đo bottleneck rồi tuning.</p>' +
            '<p class="notable-check"><b>Trước khi nộp:</b> đủ keys/constraints? FK đúng phía? FD có căn cứ? decomposition lossless? nêu chi phí cập nhật?</p>'),
        ],
      ] },
    ],
  },
  {
    number: '2', slug: 'data-warehouse-data-management', dir: '02 - Data Warehouse & Data Management', file: '13-notable-concepts.html',
    title: 'Data Warehouse & Data Management', subtitle: 'Kiến trúc · dimensional design · lịch sử · phân tích · pipeline',
    pages: [
      { title: 'Kiến trúc & mô hình đa chiều', columns: [
        [
          card('DW, OLTP & độ chi tiết', 'data-management-data-warehouse-fundamentals', '4–26',
            '<p><b>DW:</b> subject-oriented, integrated, time-variant, non-updatable; phục vụ phân tích/quyết định.</p>' +
            table(['OLTP', 'OLAP'], [['Giao dịch hiện tại, ghi nhiều', 'Lịch sử tích hợp, đọc/tổng hợp'], ['Truy vấn ngắn lặp lại', 'Ad-hoc, nhiều dữ liệu'], ['ER/normalized', 'Dimensional/cube']]) +
            '<p><b>Grain:</b> ý nghĩa một dòng fact. Grain mịn giữ từng sự kiện. Grain thô gộp nhiều sự kiện, ví dụ doanh thu mỗi cửa hàng mỗi tháng.</p>' + trap('Non-updatable vẫn cho nạp dữ liệu. Từ tổng tháng không thể suy chính xác từng giao dịch.')),
          card('Warehouse, Lake & Lakehouse', 'modern-data-management-architectures', '27–41',
            table(['Kiến trúc', 'Bản chất'], [['Warehouse', 'Dữ liệu tích hợp có cấu trúc, BI/SQL'], ['Lake', 'Dữ liệu đa dạng, lưu trữ linh hoạt'], ['Lakehouse', 'Lake + quản lý bảng/ACID, versioning, optimization'], ['Mesh', 'Domain ownership + data products'], ['Fabric', 'Metadata, integration, automation, governance']]) +
            trap('Mesh/Fabric giải quyết tổ chức/kết nối; có thể cùng tồn tại với DW/Lakehouse. Lake truyền thống không mặc định có ACID/governance như warehouse.')),
          card('4 kiến trúc kho dữ liệu', 'data-warehouse-architecture', '42–50',
            table(['Kiểu', 'Đường đi & điểm lưu ý'], [['Two-level', 'Sources → ETL → kho tập trung'], ['Independent marts', 'Mỗi mart có ETL; dễ lệch định nghĩa'], ['Dependent marts', 'Sources → EDW → marts'], ['Logical / Active', 'Mart dạng view; hỗ trợ dữ liệu mới hơn']]) +
            '<p><b>Staging:</b> vùng trung gian tích hợp/làm sạch. <b>ODS:</b> dữ liệu vận hành tích hợp. <b>EDW:</b> kho toàn doanh nghiệp. <b>Mart:</b> phục vụ phạm vi nghiệp vụ.</p>' + trap('Các loại kiến trúc là phương án thay thế; không nối thành một pipeline duy nhất.')),
        ],
        [
          card('Thiết kế Star Schema', 'dimensional-modeling-star-schema', '51–68',
            '<p><b>Fact:</b> sự kiện, FK tới dimensions, measures. <b>Dimension:</b> ngữ cảnh mô tả để lọc/nhóm. Dimension PK → Fact FK là 1:N.</p>' +
            table(['Measure', 'Cộng theo chiều nào?'], [['Additive', 'Mọi dimension: doanh thu'], ['Semi-additive', 'Một số chiều: số dư không cộng qua time'], ['Non-additive', 'Không cộng trực tiếp: tỷ lệ']]) +
            '<p><b>Star:</b> dimension ít chuẩn hóa, ít JOIN. <b>Snowflake:</b> chuẩn hóa dimension, nhiều JOIN. <b>Factless:</b> ghi nhận sự kiện/coverage dù không có numeric measure.</p>' + trap('Không trộn nhiều grain trong một fact. Tỷ lệ tổng nên tính lại từ các thành phần.')),
          card('Inmon vs. Kimball', 'inmon-kimball-approaches', '69–99',
            table(['Inmon', 'Kimball'], [['Top-down, EDW trước', 'Bottom-up theo business process'], ['ER/normalized EDW', 'Dimensional data marts'], ['Dependent data marts', 'Tích hợp qua conformed dimensions']]) +
            '<p><b>4 bước Kimball:</b> chọn business process → declare grain → chọn dimensions → xác định numeric facts.</p><p><b>Conformed dimensions:</b> định nghĩa dùng chung để các mart phân tích nhất quán. Project management là việc xuyên suốt.</p>' + trap('Bottom-up không có nghĩa các mart độc lập thiếu liên kết. Cả hai hướng đều phát triển lặp.')),
          card('Grain và chỉ tiêu trong mô hình bán hàng', 'summary-case-study-review', '152–160',
            '<p><b>Yêu cầu:</b> sản phẩm bán chạy theo thời gian/loại/vùng. <b>Grain:</b> một dòng sản phẩm trong đơn hàng. <b>Dims:</b> Date, Product, Customer. <b>Facts:</b> SoldQuantity, SoldValue.</p>' +
            '<p><b>Trình tự:</b> chốt định nghĩa “bán chạy” → grain → PK/FK → measures → SCD/hierarchy → truy vấn kiểm tra.</p>' +
            '<p>Chốt ngữ nghĩa vùng và trạng thái được tính trước khi nạp fact. Mã giao dịch có thể là degenerate dimension. Cùng một quy trình có thể cần nhiều fact nếu grain khác nhau.</p>' + trap('Top theo số lượng có thể khác top theo doanh thu. Giữ đơn vị và phạm vi lọc trong lời giải.')),
        ],
      ] },
      { title: 'Lịch sử, OLAP & pipeline', columns: [
        [
          card('SCD 0–3: nhớ theo thao tác', 'slowly-changing-dimensions', '100–113',
            table(['Type', 'Thao tác', 'Lịch sử'], [['0', 'Giữ nguyên giá trị gốc', 'Không nhận thay đổi'], ['1', 'Overwrite', 'Mất giá trị cũ'], ['2', 'Thêm dòng/version', 'Giữ nhiều phiên bản'], ['3', 'Thêm cột old/new', 'Hữu hạn theo số cột']]) +
            '<p><b>Type 2:</b> natural key nhận diện đối tượng; surrogate key nhận diện phiên bản; effective dates/current flag chọn version. Fact tham chiếu đúng version tại thời điểm sự kiện.</p>' + trap('Không đổi FK của fact cũ sang phiên bản mới.')),
          card('SCD 4–7 theo bộ slide', 'slowly-changing-dimensions', '100–113',
            table(['Type', 'Cách kết hợp'], [['4', 'Mini-dimension cho thuộc tính thay đổi nhanh'], ['5', 'Mini-dimension + Type 1 outrigger'], ['6', 'Thêm thuộc tính Type 1 vào Type 2 dimension'], ['7', 'Hai góc nhìn Type 1 (current) & Type 2 (historical)']]) +
            trap('Tên Type 4 có thể khác giữa tài liệu; dùng mini-dimension theo giáo trình này. Chọn kiểu theo nhu cầu hiện tại/lịch sử của từng thuộc tính.')),
          card('7 thao tác OLAP', 'olap-multidimensional-analysis', '114–121',
            table(['Thao tác', 'Hành động'], [['Roll-up / Drill-down', 'Tổng hợp lên / đi xuống hierarchy'], ['Slice', 'Cố định một dimension'], ['Dice', 'Chọn vùng con theo nhiều điều kiện'], ['Pivot', 'Đổi trục/hàng/cột'], ['Drill-across', 'Phân tích giữa các fact/cube tương thích'], ['Drill-through', 'Về chi tiết dữ liệu nguồn']]) +
            '<p><b>ROLAP:</b> relational; <b>MOLAP:</b> multidimensional; <b>HOLAP:</b> kết hợp.</p>' + trap('Roll-up thay mức tổng hợp; slice thay phạm vi dữ liệu. Drill-down khác drill-through.')),
        ],
        [
          card('KDD & Data Mining', 'data-mining-knowledge-discovery', '122–126',
            '<p><b>KDD:</b> cleaning/integration → selection/transformation → mining → evaluation/presentation → knowledge. Mining chỉ là một phần của KDD.</p>' +
            table(['Bài toán', 'Mục tiêu'], [['Classification / Regression', 'Nhãn rời rạc / giá trị số'], ['Clustering', 'Gom nhóm tương tự'], ['Association', 'Luật đồng xuất hiện'], ['Sequence / Outlier', 'Mẫu thứ tự / bất thường']]) +
            '<p><b>CRISP-DM:</b> business understanding → data understanding → preparation → modeling → evaluation → deployment.</p>'),
          card('ETL/ELT & 4 trụ cột pipeline', 'data-pipeline-data-integration', '127–143',
            eq('ETL: Extract → Transform → Load<br>ELT: Extract → Load → Transform') +
            list(['<b>Automation:</b> DAG, dependency, schedule, retry.', '<b>Contracts:</b> schema và quy tắc chất lượng.', '<b>Scale & recovery:</b> fault tolerance, idempotency.', '<b>Observability:</b> logs, metrics, alerts, freshness.']) +
            '<p><b>Lineage:</b> nguồn & biến đổi; <b>profiling:</b> khảo sát dữ liệu; <b>orchestration:</b> điều phối phụ thuộc. Integration lifecycle: plan/analyze → design → develop → implement/monitor.</p>'),
          card('Nhận diện vai trò & chốt tự luận', 'related-technologies', '144–151',
            table(['Vai trò trong giáo trình', 'Ví dụ'], [['Warehouse/analytics', 'Redshift, BigQuery, Teradata'], ['Lakehouse table layer', 'Delta Lake'], ['Orchestration', 'Airflow'], ['Event streaming', 'Kafka'], ['ETL/integration', 'Kettle, Talend, ODI, SSIS']]) +
            '<p class="notable-check"><b>Trước khi nộp:</b> có grain rõ? measures đúng tính cộng? lịch sử/current phân biệt? marts dùng chung dimension? pipeline có retry, contract và giám sát?</p>' + trap('Công cụ không thay thế quyết định kiến trúc. Bảng là vai trò trong bài học, không so sánh phiên bản sản phẩm hiện tại.')),
        ],
      ] },
    ],
  },
  {
    number: '3', slug: 'modern-data-management-processing', dir: '03 - Modern Data Management & Processing', file: '12-notable-concepts.html',
    title: 'Modern Data Management & Processing', subtitle: 'Processing paradigms · distributed storage · MapReduce · Spark',
    pages: [
      { title: 'Chọn mô hình & tối ưu lưu trữ', columns: [
        [
          card('Big Data & kiến trúc hiện đại', 'big-data-fundamentals-analytics', '10–23',
            table(['5V', 'Câu hỏi'], [['Volume', 'Bao nhiêu dữ liệu?'], ['Velocity', 'Phát sinh/xử lý nhanh cỡ nào?'], ['Variety', 'Những loại & cấu trúc gì?'], ['Veracity', 'Tin cậy/chất lượng đến đâu?'], ['Value', 'Tạo giá trị nghiệp vụ gì?']]) +
            '<p><b>3 nhóm thách thức:</b> Data, Process, Management. Kiến trúc hiện đại thường tách storage/compute, hỗ trợ nhiều compute engine và workload.</p>' + trap('Big Data không chỉ là dung lượng. Chọn kiến trúc theo workload, correctness và chi phí.')),
          card('Transaction, Batch & Stream', 'data-processing-paradigms', '24–36',
            table(['Mô hình', 'Đơn vị / mục tiêu'], [['Transaction', 'Giao dịch / consistency'], ['Batch', 'Tập hữu hạn / throughput'], ['Stream', 'Sự kiện liên tục / latency thấp']]) +
            '<p><b>ACID:</b> Atomicity, Consistency, Isolation, Durability. <b>Materialized:</b> lưu kết quả trung gian; <b>pipelined:</b> chuyển tiếp kết quả khi có thể.</p><p><b>Centralized:</b> một nơi xử lý; <b>distributed:</b> nhiều node, thêm coordination và communication.</p>' + trap('Độ trễ thấp không tự bảo đảm đúng kết quả; throughput và latency là hai đại lượng khác nhau.')),
          card('Lambda & Kappa: đúng nhánh', 'data-processing-paradigms', '24–36',
            '<div class="notable-branches" role="group" aria-label="Lambda có hai nhánh song song"><span>Batch layer → Batch views ↘</span><span>Speed layer → Real-time views ↗</span><b>Serving: hợp nhất kết quả hai nhánh</b></div>' +
            '<p><b>Lambda:</b> batch chính xác trên lịch sử + speed xử lý phần mới; đổi lại duy trì hai logic/pipeline.</p><p><b>Kappa:</b> một stream pipeline; replay log khi cần xử lý lại.</p>' + trap('Batch và Speed là song song, không phải Batch → Speed. Replay cần log còn đủ dữ liệu và logic xử lý phù hợp.')),
        ],
        [
          card('Chọn index theo query shape', 'data-indexing-processing-optimization', '37–56',
            table(['Truy vấn / lưu trữ', 'Công cụ'], [['Equality / range', 'Hash / B-tree (tùy nhu cầu range)'], ['Composite', 'Leading-column rule; covering index'], ['Columnar', 'Min/max, zone maps, skip indexes'], ['Lakehouse', 'Partition pruning, file stats, clustering'], ['Membership', 'Bloom: loại chắc phần tử vắng']]) +
            '<p><b>Đo:</b> selectivity, bytes scanned, query plan, throughput, p95/p99; kiểm tra chi phí ghi và dung lượng.</p>' + trap('Có index không đồng nghĩa optimizer sẽ dùng; thứ tự cột và điều kiện lọc quyết định hiệu quả.')),
          card('LSM-tree & amplification', 'data-indexing-processing-optimization', '37–56',
            eq('Write + WAL → Memtable → Flush → SSTable<br>Compaction: hợp nhất các sorted files') +
            '<p><b>WAL:</b> log phục hồi; <b>memtable:</b> cấu trúc ghi trong RAM; <b>SSTable:</b> file bất biến có thứ tự. Bloom giúp tránh đọc file chắc chắn không chứa key.</p>' +
            table(['Amplification', 'Chi phí tăng thêm'], [['Read', 'Đọc nhiều nơi/file cho một yêu cầu'], ['Write', 'Ghi lại qua flush/compaction'], ['Space', 'Nhiều version/file chờ dọn']]) + trap('Tối ưu ghi có thể tăng chi phí đọc, compaction hoặc dung lượng.')),
          card('SQL / NoSQL / NewSQL', 'database-technologies', '57–78',
            table(['Nhóm', 'Gợi nhớ'], [['SQL', 'Relational, SQL, transactions'], ['NoSQL', 'Key-value, document, wide-column, graph'], ['NewSQL', 'Relational/SQL + ACID + scale-out']]) +
            '<p><b>Key-value:</b> lookup theo key. <b>Document:</b> dữ liệu lồng; embedding vs referencing. <b>Wide-column:</b> row key/column families. <b>Graph:</b> node, edge và traversal.</p>' +
            trap('NoSQL không đồng nghĩa “không ACID” hay “không schema”. Hỗ trợ giao dịch/consistency tùy hệ thống; không suy ra chỉ từ tên nhóm.')),
        ],
      ] },
      { title: 'Thực thi phân tán & cách giải bài', columns: [
        [
          card('HDFS: metadata khác data path', 'hadoop-ecosystem-hdfs', '79–95',
            list(['<b>NameNode:</b> namespace, metadata, block mapping, FsImage/EditLog.', '<b>DataNode:</b> lưu block, phục vụ đọc/ghi; client trao đổi data trực tiếp.', '<b>Read:</b> hỏi metadata → chọn replica → đọc DataNode.', '<b>Write:</b> xin vị trí → ghi pipeline replicas → acknowledgements.']) +
            eq('Số block = ⌈file size / block size⌉') +
            '<p>Replication nhân số bản của từng block và payload theo hệ số k. Dung lượng payload là k × tổng size file, chưa gồm metadata và overhead.</p>' + trap('Block size và replication là cấu hình. Block cuối không mặc định đầy, số block phải làm tròn theo từng file.')),
          card('YARN: ai quản lý việc gì?', 'hadoop-yarn', '96',
            table(['Thành phần', 'Phạm vi'], [['ResourceManager', 'Phân bổ tài nguyên cluster'], ['NodeManager', 'Tài nguyên & containers trên node'], ['ApplicationMaster', 'Điều phối một application'], ['Container', 'Gói tài nguyên chạy task']]) +
            '<p><b>Luồng:</b> submit application → cấp container chạy ApplicationMaster → AM xin tài nguyên → NodeManagers chạy tasks → theo dõi/hoàn tất.</p>' + trap('YARN quản lý tài nguyên; HDFS quản lý lưu trữ. ApplicationMaster không phải ResourceManager toàn cluster.')),
          card('MapReduce: key quyết định đường đi', 'mapreduce-model', '97–111',
            eq('Input → Map → Partition + Shuffle/Sort → Reduce') +
            '<p><b>Mapper:</b> sinh (k,v). <b>Partitioner:</b> cùng key vào cùng reducer. <b>Shuffle/sort:</b> nhóm key. <b>Reducer:</b> tổng hợp values.</p><p><b>Word count:</b> (hello,1), (hello,1) → hello:[1,1] → (hello,2).</p><p><b>Combiner:</b> tổng hợp cục bộ tùy chọn; không được dựa vào việc chắc chắn chạy. Số mapper theo input splits; reducer là cấu hình, không mặc định bằng số key.</p>' + trap('Average không thể combine bằng trung bình của các trung bình; cần giữ sum và count.')),
        ],
        [
          card('Spark: lazy DAG & lineage', 'apache-spark-structured-streaming', '112–125',
            '<p><b>Driver:</b> lập kế hoạch/điều phối. <b>Executors:</b> thực thi tasks, lưu/cache dữ liệu. Cluster manager cấp tài nguyên.</p>' +
            table(['Khái niệm', 'Ý nghĩa'], [['RDD', 'Phân tán, immutable, có lineage'], ['Transformation', 'map/filter tạo dataset mới; lazy'], ['Action', 'count/collect/reduce kích hoạt tính toán'], ['Persistence', 'Giữ kết quả RAM/disk để tái sử dụng']]) +
            trap('Spark không bắt buộc mọi dữ liệu nằm RAM. Lineage là quan hệ phép biến đổi, không phải nhân bản mọi RDD. Collect đưa dữ liệu về driver.')),
          card('Structured Streaming & semantics', 'apache-spark-structured-streaming', '112–125',
            '<p><b>Unbounded input table → incremental query → result table → output sink.</b> Trigger xác định thời điểm thực thi; checkpoint lưu tiến độ/trạng thái.</p>' +
            table(['Output mode', 'Xuất gì?'], [['Append', 'Dòng mới đủ điều kiện xuất'], ['Update', 'Dòng kết quả thay đổi'], ['Complete', 'Toàn bộ bảng kết quả']]) +
            '<p><b>Micro-batch:</b> batch nhỏ theo trigger. <b>Continuous:</b> luồng liên tục, at-least-once theo slide 120. Unbounded Table là mô hình logic, không buộc giữ mọi dữ liệu trong RAM.</p>' +
            '<p><b>At-most-once:</b> có thể mất, không giao lặp. <b>At-least-once:</b> có thể lặp. <b>Exactly-once:</b> một hiệu ứng trong phạm vi bảo đảm.</p>' + trap('End-to-end còn phụ thuộc source, sink và phục hồi; broker/engine riêng không đủ.')),
          card('So sánh & kiểm tra lời giải', 'evaluation-comparison', '126–129',
            table(['Mô hình', 'Điểm cân nhắc'], [['MapReduce', 'Batch, disk I/O, latency cao, locality'], ['Spark', 'DAG, batch/stream, hợp iterative/ML'], ['Flink', 'Stream-first dataflow; cả stream/batch']]) +
            '<p><b>Đánh giá:</b> ease of use, performance, fault tolerance, scalability, correctness; nêu workload và giả định.</p>' +
            '<p><b>5 quyết định:</b> language paradigm, data transfer, semantics, state-saving, reprocessing. Nghiên cứu tại slide 126 chỉ ra state-saving ảnh hưởng cả 5 tiêu chí.</p>' +
            '<p class="notable-check"><b>Trước khi nộp:</b> input/output từng stage? nhánh độc lập? key cùng reducer? phân biệt metadata/data? source/sink có bảo đảm gì?</p>' + trap('So sánh trong bài học không phải benchmark cho mọi cấu hình.')),
        ],
      ] },
    ],
  },
  {
    number: '3.5', slug: 'indexing-query-performance', dir: '04 - Indexing & Query Performance', file: '14-notable-concepts.html',
    title: 'Indexing & Query Performance', subtitle: 'Block costs · ordered indexes · trees · Bloom · query optimization',
    pages: [
      { title: 'Tính I/O & ordered indexes', columns: [
        [
          card('Blocking factor: làm tròn đúng', 'physical-storage-record-organization', '4–18',
            '<p>Ký hiệu: B = bytes/block; R = bytes/record; r = số records; b = số data blocks. Bỏ qua header/overhead nếu đề không nêu.</p>' +
            eq('Unspanned: bfr = ⌊B/R⌋; b = ⌈r/bfr⌉<br>Spanned lý tưởng: b ≈ ⌈rR/B⌉') +
            '<p>Byte header, slot hoặc pointer làm giảm vùng dùng được hoặc tăng kích thước record. Phải tính theo layout được cho trước khi chia block.</p>' + trap('Record không cắt qua block thì dùng floor cho bfr, ceil cho số block. R > B không lưu unspanned theo mô hình này.')),
          card('Heap, sorted & hash file', 'file-organization', '19–22',
            table(['Tổ chức', 'Mạnh / yếu'], [['Heap', 'Thêm dễ; tìm thường phải scan'], ['Sorted', 'Binary/range thuận lợi; duy trì thứ tự tốn chi phí'], ['Hash', 'Equality theo hash key; không hỗ trợ range tự nhiên']]) +
            '<p><b>Unordered linear search:</b> tìm thấy trung bình khoảng b/2 block; không thấy cần b. <b>Sorted key:</b> binary search theo mô hình khoảng ⌈log₂b⌉.</p>' + trap('Ghi rõ tìm thấy/không thấy, key/non-key, cold/cache. Hash collision không có nghĩa hai record là cùng key.')),
          card('Primary / clustering / secondary', 'single-level-ordered-indexes', '23–50',
            table(['Index theo giáo trình', 'Data file / entry'], [['Primary', 'Sắp theo key; sparse, 1 entry/block'], ['Clustering', 'Sắp theo non-key; entry cho distinct value'], ['Secondary key', 'Non-ordering key; dense, 1 entry/record'], ['Secondary non-key', 'Dense/non-dense tùy cách lưu con trỏ (slide 50)']]) +
            '<p><b>Dense:</b> phủ mọi search-key value (key field thường mỗi record). <b>Sparse:</b> chỉ một số anchors, dựa vào thứ tự data file.</p>' + trap('“Primary index” ở đây là mô hình textbook, không đồng nhất mọi cách DBMS triển khai PRIMARY KEY.')),
        ],
        [
          card('Tính một tầng index', 'single-level-ordered-indexes', '23–50',
            '<p>V = bytes/search key; P = bytes/pointer. Mô hình entry cố định E = V + P.</p>' +
            eq('bfrᵢ = ⌊B/(V + P)⌋<br>bᵢ = ⌈số entries / bfrᵢ⌉') +
            '<p><b>Primary sparse:</b> entries ≈ b. <b>Secondary dense key:</b> entries = r. <b>Clustering:</b> entries = số giá trị phân biệt.</p><p><b>Binary-search index file:</b> khoảng ⌈log₂bᵢ⌉ + 1 data I/O (bᵢ &gt; 1, theo slide). Non-key có thể thêm pointer/data blocks.</p>' + trap('Nếu chỉ có 1 index block và cold cache, vẫn cần đọc block ấy. Nêu rõ cache, pointer và số records cần lấy.')),
          card('Multilevel index: đếm từng tầng', 'multilevel-indexes', '51–64',
            eq('b₁ = ⌈entries₁ / f⌉<br>bₖ₊₁ = ⌈bₖ / f⌉; dừng khi bₜ = 1') +
            '<p><b>f:</b> số entries/tầng chứa trong block theo mô hình đề. Upper levels đánh chỉ mục tầng dưới, không đánh lại tất cả records.</p><p><b>Cold search:</b> t index-block I/O + 1 data-block I/O cho key lookup. Tổng dung lượng index = b₁ + … + bₜ blocks.</p>' + trap('Số tầng ≠ tổng số block. Tính lặp và làm tròn từng tầng; không chỉ thay một công thức log khi đề có node occupancy khác.')),
          card('Composite & function-based', 'composite-function-based-indexes', '65–68',
            '<p><b>Index (A,B,C):</b> lookup/range tận dụng thứ tự từ leading columns; predicate trên A hoặc A,B thuận lợi hơn chỉ B. Covering index có đủ cột truy vấn nên có thể giảm truy xuất data.</p><p><b>Function-based:</b> lưu giá trị biểu thức, ví dụ LOWER(name), để phục vụ predicate phù hợp.</p>' +
            trap('Không kết luận mọi truy vấn thiếu A đều không thể dùng index; optimizer/DBMS có ngoại lệ. Expression, collation và SQL predicate phải khớp khả năng của index.')),
        ],
      ] },
      { title: 'Cây, bộ lọc & tối ưu truy vấn', columns: [
        [
          card('B-tree vs. B+-tree', 'b-tree-b-plus-tree', '69–78',
            table(['B-tree', 'B+-tree'], [['Data pointers ở internal & leaf', 'Data pointers chỉ ở leaf'], ['Tìm có thể dừng ở internal', 'Tìm record đi tới leaf'], ['Split: chuyển median lên', 'Split leaf: copy separator lên'], ['Range kém thuận tiện hơn', 'Linked leaves thuận range']]) +
            '<p>p = max internal children; max keys = p − 1; non-root min children = ⌈p/2⌉; min internal keys = ⌈p/2⌉ − 1.</p>' +
            eq('B+ leaf không phải root (theo slide 78):<br>⌈p<sub>leaf</sub>/2⌉ ≤ số leaf keys ≤ p<sub>leaf</sub>') + trap('Root internal có ≥ 2 con; root là leaf có ngoại lệ. Slide 77–78 không nhất quán; bài tập dùng p_leaf là max keys theo slide 78.')),
          card('B+ theo slide: upper-bound trái', 'b-tree-b-plus-tree', '75–78',
            eq('Separator K = max(cây con trái)<br>P₁: X ≤ K₁; Pᵢ: Kᵢ₋₁ &lt; X ≤ Kᵢ<br>P cuối: X &gt; khóa cuối') +
            '<p>Separator của B+ leaf được sao chép lên nút cha, key vẫn ở leaf. Các linked leaves chứa dữ liệu theo thứ tự và phục vụ range scan.</p><p><b>Insert:</b> tìm leaf → thêm có thứ tự → split overflow → cập nhật/copy separator → xử lý parent. <b>Delete:</b> xóa → borrow nếu được → merge khi cần; cập nhật ancestor separator; có thể co root.</p>' + trap('Không trộn quy ước min(right) của tài liệu khác. Split internal khác split leaf.')),
          card('LSM-tree: ghi, merge & đánh đổi', 'lsm-tree', '79–84',
            '<p><b>LSM:</b> WAL + memtable → flush SSTable → compaction. Giáo trình còn mô tả C₀ trong RAM, C₁/C₂… trên disk và cascading merge khi tầng đầy.</p><p>Tối ưu ghi nối tiếp; tìm kiếm có thể phải xét nhiều tầng/version. Compaction hợp nhất dữ liệu, dọn version/tombstone theo cơ chế hệ thống; tăng write I/O. Bloom giúp loại file chắc chắn vắng key.</p>' + trap('LSM không phải cây B+ trong RAM. Đổi hiệu năng ghi lấy read/write/space amplification; không coi merge là thao tác miễn phí.')),
        ],
        [
          card('Bloom: membership & xác suất', 'hash-index-bloom-filter', '90–95',
            '<p><b>Ký hiệu:</b> d hash functions; N bits; n phần tử đã chèn. Có bit 0 → chắc chắn vắng; tất cả bit 1 → có thể có. Không xóa tùy ý trong Bloom chuẩn.</p>' +
            eq('Theo mô hình slide 94:<br>φ = (1 − d/N)ⁿ; P<sub>FP</sub> ≈ (1 − φ)ᵈ<br>Hash độc lập, đều trên N bits:<br>φ = (1 − 1/N)<sup>dn</sup><br>P<sub>FP</sub> ≈ (1 − φ)ᵈ ≈ (1 − e<sup>−dn/N</sup>)ᵈ') +
            '<p>P là xác suất ước lượng với query có key thật sự vắng. Nφ và N(1−φ) lần lượt là số bit 0 và 1 kỳ vọng.</p>' + trap('Công thức P không phải đẳng thức chính xác cho mọi Bloom hữu hạn. Không trộn hai giả định hash; ví dụ slide 93 dùng hash phụ thuộc.')),
          card('Bitmap & điều kiện Boolean', 'bitmap-index', '96–98',
            '<p>Mỗi giá trị có bitmap theo cùng thứ tự record IDs. OR = hợp, AND = giao; NOT cần giới hạn đúng tập records.</p>' +
            eq('AND là giao, OR là hợp các tập RID<br>IN(v₁,…,vₖ) = bitmap(v₁) OR … OR bitmap(vₖ)<br>COUNT(*) = số bit 1 trong bitmap kết quả') +
            '<p>Thích hợp low cardinality, read-heavy DW. Cập nhật nhiều làm tăng chi phí duy trì. Boolean predicates cần giữ cùng thứ tự record IDs.</p>' + trap('Giữ ngoặc truy vấn và thứ tự record. Trạng thái trống/NULL không tự động là single.')),
          card('Query optimization: giữ semantics', 'query-performance-improvement', '99–115',
            list(['<b>Người thiết kế:</b> partition, materialized view, indexes, SQL và tài nguyên.', '<b>DBMS:</b> plan caching, semantic optimization, rewriting, heuristic/cost-based plans.', '<b>Cost:</b> storage access, computation, memory, storage, communication.', '<b>Rewrite:</b> so sánh JOIN/subquery theo cardinality, duplicates và NULL; không thay predicate.']) +
            '<p class="notable-check"><b>Trước khi nộp:</b> bytes/I/O đúng đơn vị? đủ data-block cost? cây đúng separator? query tương đương?</p>' + trap('Slide 115 lệch dấu Salary: giữ điều kiện > 200000 của truy vấn gốc khi viết lại.')),
        ],
      ] },
    ],
  },
  {
    number: '4', slug: 'other-research-issues', dir: '05 - Other Research Issues', file: '10-notable-concepts.html',
    title: 'Other Research Issues', subtitle: 'Workload → yêu cầu đo được → kiến trúc → vận hành tin cậy',
    pages: [
      { title: 'Phân tích workload & phân phối dữ liệu', columns: [
        [
          card('Ứng dụng hiện đại: bắt đầu từ yêu cầu', 'modern-database-applications', '4–6',
            '<p>Hệ thống hiện đại có nhiều nguồn, nhiều kiểu dữ liệu, tốc độ cao và nhiều consumers. BI, ML/AI, ứng dụng và đối tác có thể có access patterns khác nhau.</p><p><b>Nguyên tắc:</b> xác định nhu cầu nghiệp vụ → chuyển thành tiêu chí đo được → chọn data model/architecture → đo dưới tải thực tế.</p>' +
            trap('Không chọn công nghệ từ tên sản phẩm trước khi biết query shape, consistency, latency, scale và chi phí vận hành.')),
          card('6 nhóm workload requirements', 'workload-analysis', '7–8',
            table(['Nhóm', 'Cần ghi rõ'], [['Access pattern', 'Point/range, JOIN, graph, vector'], ['Consistency', 'Strong, transactional, causal, eventual'], ['Latency / throughput', 'p95/p99, reads/writes/s, bursts'], ['Scale / locality', 'Volume, growth, geo, tenant skew'], ['Availability / recovery', 'Failover, backup, RPO, RTO'], ['Governance / economics', 'Residency, retention, audit, unit cost']]) +
            '<p><b>RPO:</b> mức mất dữ liệu chấp nhận. <b>RTO:</b> thời gian phục hồi mục tiêu.</p>' + trap('RPO khác RTO; có backup chưa chứng minh restore đạt mục tiêu.')),
          card('Latency, throughput & consistency', 'workload-analysis', '7–8',
            '<p><b>Latency:</b> thời gian một yêu cầu; <b>throughput:</b> lượng xử lý/đơn vị thời gian. p99 = 250 ms: khoảng 99% mẫu hoàn thành trong ≤ 250 ms; không phải trung bình.</p>' +
            table(['Bảo đảm', 'Nhớ nhanh'], [['Strong', 'Giá trị mới nhất theo bảo đảm hệ thống'], ['Transactional', 'Giao dịch bảo toàn ràng buộc'], ['Causal', 'Giữ thứ tự nhân quả'], ['Eventual', 'Replica hội tụ nếu không còn update']]) +
            trap('Thông lượng cao có thể đi kèm tail latency xấu. “Eventual” không cho một thời hạn hội tụ cố định.')),
        ],
        [
          card('Match data model to query shape', 'workload-analysis', '7–8',
            table(['Workload', 'Mô hình'], [['Transaction / JOIN', 'Relational / distributed SQL'], ['Nested object', 'Document'], ['Point lookup / cache', 'Key-value'], ['Large distributed writes', 'Wide-column theo access pattern'], ['OLAP / aggregation', 'Columnar'], ['Traversal / full-text / similarity', 'Graph / search / vector']]) +
            '<p><b>Polyglot persistence:</b> nhiều DB theo workload; đổi lại thêm đồng bộ, consistency, governance và vận hành.</p>' + trap('Chỉ thêm DB khi lợi ích bù được độ phức tạp; không phải mỗi chức năng đều cần một database mới.')),
          card('Partitioning khác replication', 'data-distribution', '9',
            table(['Partitioning / sharding', 'Replication'], [['Chia dữ liệu thành phần', 'Sao chép dữ liệu'], ['Mục tiêu: scale', 'Mục tiêu: availability'], ['Hot key, skew, rebalance', 'Lag, consistency, failover']]) +
            '<p><b>Định tuyến theo hình nguồn:</b> request → partition map (key→shard) → replica set (leader/quorum) → region/local reads.</p><p><b>Kiểm tra:</b> cross-shard transactions, network partitions, tail latency, quorum availability, reshard/rebalance time.</p>' + trap('Replication không thay thế backup. Một shard có thể có nhiều replicas.')),
          card('Trusted Data Product & 4 áp lực', 'data-engineering-challenges', '10–11',
            '<p><b>More sources, speed, complexity, consumers:</b> tăng yêu cầu tích hợp, freshness, schema evolution và phục vụ đồng thời.</p><p><b>Trusted Data Product:</b> chất lượng, kịp thời, an toàn, dễ khám phá; có mục tiêu dịch vụ đo được và chi phí hợp lý.</p><p><b>Data contract:</b> schema + quality/business rules. <b>Lineage:</b> nguồn và biến đổi. <b>SLO:</b> mục tiêu mức dịch vụ.</p>' + trap('Pipeline chạy thành công không tự chứng minh dữ liệu đúng, đủ hoặc đủ mới cho consumer.')),
        ],
      ] },
      { title: 'Ingestion, Lakehouse & AI serving', columns: [
        [
          card('Thách thức → phản hồi kỹ thuật', 'data-engineering-challenges', '10–11',
            table(['Triệu chứng', 'Phản hồi theo bài học'], [['Silos / định nghĩa lệch', 'Data products, semantics, catalog'], ['Latency / throughput', 'Batch, CDC, stream, SLO'], ['Quality / schema drift', 'Contracts, validate, quarantine'], ['Reliability / recovery', 'Idempotency, retry, checkpoint, backfill'], ['Security / compliance', 'Least privilege, masking, audit, retention'], ['Cost / performance', 'Isolation, pruning, compaction, budget']]) +
            trap('Nêu được nguyên nhân và cách đo hiệu quả; không chỉ liệt kê tên công nghệ.')),
          card('Reference architecture: các vai trò', 'reference-architecture', '12',
            '<p><b>Sources:</b> raw data/events. <b>Ingestion:</b> nhận dữ liệu. <b>Event Backbone:</b> lưu/phân phối events. <b>Processing:</b> transform/clean/aggregate. <b>Storage:</b> giữ dữ liệu. <b>Serving:</b> API, reports, features.</p><p><b>Control Plane xuyên suốt:</b> catalog/lineage, identity/policy, quality, observability. Tách components bằng contracts, replayable events, open formats và ownership rõ.</p>' + trap('Một nhóm song song hay một lớp chức năng không tự động là các bước tuần tự.')),
          card('Batch / CDC / Streaming', 'batch-cdc-streaming', '13',
            table(['Cách làm', 'Đơn vị / tình huống'], [['Batch', 'Đợt hữu hạn; báo cáo, snapshot, backfill'], ['CDC', 'INSERT/UPDATE/DELETE; đồng bộ DB changes'], ['Streaming', 'Events liên tục; realtime analytics']]) +
            '<p><b>CDC log-based:</b> source DB → WAL/binlog → connector → events → target. CDC có thể là đầu vào của streaming. Batch còn hữu ích cho backfill và xử lý lại lịch sử.</p>' + trap('CDC là cách thu nhận thay đổi; streaming là mô hình luồng. Chúng không loại trừ nhau.')),
        ],
        [
          card('Delivery semantics & recovery', 'batch-cdc-streaming', '13',
            table(['Semantics', 'Rủi ro / bảo đảm'], [['At-most-once', 'Có thể mất; không giao lặp'], ['At-least-once', 'Có thể trùng; cần dedup/idempotency'], ['Exactly-once', 'Một hiệu ứng trong phạm vi thiết kế']]) +
            '<p><b>Idempotency:</b> retry không thêm tác động. <b>Checkpoint:</b> lưu state/tiến độ. <b>Replay:</b> phát lại event. <b>Backfill:</b> bổ sung lịch sử.</p>' +
            trap('Exactly-once cần source + engine + sink, retry hữu hạn và reconciliation. Chỉ broker có bảo đảm là chưa đủ.')),
          card('Medallion & các lớp Lakehouse', 'lakehouse-medallion-architecture', '14',
            eq('Bronze (raw) → Silver (trusted) → Gold (product)') +
            '<p><b>Bronze:</b> giữ fidelity, replay/audit. <b>Silver:</b> clean, dedup, validate, conformed keys. <b>Gold:</b> metrics, business models, ML features.</p>' +
            '<p><b>Ví dụ tài chính trong bài:</b> Bronze giữ OHLCV/tin tức/API gốc; Silver chuẩn hóa timestamp và loại trùng; Gold tạo indicators, sentiment, ML features và business metrics.</p>' + trap('Medallion là tầng chất lượng, không phải tên sản phẩm. Giữ fidelity của Bronze để replay/audit; Gold gắn nhu cầu consumer.')),
          card('Serving & AI có căn cứ', 'data-serving-ai', '15',
            '<p><b>Data products:</b> Customer 360, Orders & Inventory, Device Telemetry, Fraud Signals, Product Metrics. Một product có thể có nhiều serving paths.</p><p><b>AI serving:</b> truy hồi tài liệu theo metadata đã quản trị và quyền truy cập. Đánh giá kết quả, dẫn chứng từng kết luận bằng nguồn truy hồi và thu phản hồi để cải thiện.</p>' +
            '<p class="notable-check"><b>Khung tự luận:</b> requirement đo được → nguyên nhân → phản hồi kỹ thuật → trade-off → tiêu chí kiểm thử.</p>' +
            trap('Vector gần nhau chưa chứng minh câu trả lời đúng hay người dùng được phép xem nguồn.')),
        ],
      ] },
    ],
  },
];

// Keep SCD together and put OLAP with the pipeline/technology reference column.
const dwBack = notableChapters[1].pages[1].columns;
[dwBack[0][2], dwBack[1][0]] = [dwBack[1][0], dwBack[0][2]];

// Audit additions use exact card titles so an ambiguous/missing anchor fails the build.
function insertAfter(number, title, ...cards) {
  const chapter = notableChapters.find(c => c.number === number);
  const columns = chapter.pages.flatMap(p => p.columns);
  const matches = columns.filter(column => column.some(c => c.title === title));
  if (matches.length !== 1) throw new Error(`Notable anchor: ${number} / ${title}`);
  const column = matches[0];
  column.splice(column.findIndex(c => c.title === title) + 1, 0, ...cards);
}

insertAfter('1', 'ER → Relational: đặt FK ở đâu?',
  card('4 cách mapping specialization', 'data-model-mapping', '166–179',
    table(['Cách', 'Điều kiện / đánh đổi'], [['Superclass + subclasses', 'Mọi tổ hợp total/partial, disjoint/overlap'], ['Chỉ subclasses', 'Cần total; overlap có thể lặp dữ liệu chung'], ['Một bảng + một type flag', 'Dùng cho disjoint; cho phép partial bằng trạng thái phù hợp'], ['Một bảng + nhiều type flags', 'Hỗ trợ overlap/partial; có thể nhiều NULL']]) +
    '<p><b>Category:</b> subclass của hợp nhiều superclass; có thể cần surrogate key. <b>Shared subclass:</b> thuộc giao các superclass.</p>' + trap('Chọn mapping phải giữ membership, kế thừa và ràng buộc; PK/FK riêng lẻ không diễn đạt mọi ràng buộc EER.')));
insertAfter('1', 'Bao đóng, khóa & phủ tối tiểu',
  card('Tất cả khóa & tương đương tập FD', 'functional-dependencies', '229–252',
    eq('N = U − RHS; D = RHS − LHS<br>L = U − (N⁺ ∪ D)') +
    '<p><b>N–D–L:</b> N phải thuộc mọi khóa. Nếu N⁺ = U, N là khóa; nếu chưa đủ, thử N ∪ S với S ⊆ L, giữ các superkey tối tiểu và bỏ supersets của khóa đã tìm.</p>' +
    eq('F phủ G ⇔ G ⊆ F⁺<br>F ≡ G ⇔ G ⊆ F⁺ và F ⊆ G⁺') +
    trap('Chứng minh tương đương phải đủ hai chiều; tìm một khóa chưa phải tìm tất cả khóa.')));
insertAfter('1', 'Decomposition: hai tiêu chí riêng',
  card('3NF, BCNF và các tính chất phân rã', 'normalization-decomposition', '273–295',
    '<p>Một FD X → A có X không là superkey vẫn đạt điều kiện 3NF nếu A là prime. FD ấy vi phạm BCNF. Prime được xét theo tất cả candidate keys.</p>' +
    table(['Tính chất', 'Điều kiện'], [['Lossless', 'JOIN các projection trả đúng mọi relation hợp lệ theo F'], ['Dependency-preserving', 'Kiểm mọi FD gốc qua FD chiếu ở các bảng con'], ['BCNF', 'Mọi determinant không tầm thường là superkey']]) +
    '<p>Phân rã BCNF có thể giữ lossless nhưng mất bảo toàn FD. Tổng hợp 3NF từ minimal cover và bảng chứa khóa có thể bảo đảm cả hai tính chất.</p>' + trap('Bảo toàn thuộc tính chưa đủ kết luận lossless hoặc bảo toàn FD.')));


insertAfter('2', 'Thiết kế Star Schema',
  card('Grain, hierarchy & tổng hợp tỷ lệ', 'dimensional-modeling-star-schema', '51–68',
    '<p><b>Grain:</b> ý nghĩa một dòng fact. <b>Dimension:</b> trục phân tích. <b>Hierarchy:</b> đường tổng hợp. <b>Level:</b> một cấp; <b>member:</b> một giá trị tại cấp đó.</p><p>Hierarchy biểu diễn các levels và đường tổng hợp. Member là giá trị cụ thể tại một level. Roll-up đổi mức tổng hợp của kết quả, grain gốc không tự đổi.</p>' +
    eq('Profit margin tổng = ΣProfit / ΣRevenue<br>Average tổng = Σsum / Σcount') +
    trap('Không cộng tỷ lệ hoặc lấy trung bình không trọng số của các nhóm khác cỡ. Số dư là semi-additive, không cộng các snapshot qua time.')));
insertAfter('2', 'SCD 0–3: nhớ theo thao tác',
  card('SCD Manager: nhận diện đúng lịch sử', 'slowly-changing-dimensions', '100–113',
    '<p><b>As-was:</b> thuộc tính tại lúc giao dịch. <b>As-is:</b> thuộc tính hiện tại. Chọn SCD cho từng thuộc tính theo business rule; sửa dữ liệu nhập sai khác một thay đổi nghiệp vụ thật.</p>' +
    table(['Khóa / bước', 'Vai trò'], [['Natural key', 'Định danh nghiệp vụ từ source'], ['Surrogate key', 'Định danh một dòng/version dimension'], ['Durable key', 'Cùng đối tượng qua các versions'], ['Type 2 change', 'Đóng version cũ, thêm version/SK mới; fact tra version tại event time']]) +
    trap('CRC chỉ gợi ý bản ghi đổi; có thể collision. Không dùng CRC như chứng minh tuyệt đối hai bản ghi giống nhau.')));
insertAfter('2', 'ETL/ELT & 4 trụ cột pipeline',
  card('Integration, orchestration & retry', 'data-pipeline-data-integration', '127–143',
    table(['Khái niệm', 'Không nên đánh đồng'], [['Pipeline', 'Đường vận chuyển/xử lý dữ liệu'], ['Integration', 'Kết nối, ánh xạ và thống nhất dữ liệu'], ['Orchestration', 'Điều phối DAG, schedule, dependency, retry'], ['Point-to-point', 'Kết nối trực tiếp từng cặp'], ['Hub-and-spoke / Pub-sub', 'Trung tâm tích hợp / phát cho subscribers']]) +
    '<p>Retry cùng batch phải giữ nguyên hiệu ứng đúng nghiệp vụ. Unique key, UPSERT/MERGE hoặc dedup giúp idempotency. Chỉ nâng mốc nạp khi dữ liệu và trạng thái commit đã an toàn.</p>' + trap('Idempotency tránh hiệu ứng lặp; không tự chứng minh pipeline không mất dữ liệu. Theo dõi freshness/quality bên cạnh trạng thái job.')));

insertAfter('3', 'Big Data & kiến trúc hiện đại',
  card('5 kiểu analytics: nhớ câu hỏi', 'big-data-fundamentals-analytics', '22–23',
    table(['Kiểu', 'Câu hỏi'], [['Descriptive', 'Điều gì đã xảy ra?'], ['Diagnostic', 'Vì sao xảy ra?'], ['Predictive', 'Điều gì có thể xảy ra tiếp?'], ['Prescriptive', 'Nên làm gì với các ràng buộc?'], ['Cognitive', 'Còn insight/quan hệ nào chưa nhận biết?']]) +
    '<p><b>Information → Insights → Decision → Action.</b> Inquisitive gần Diagnostic; Pre-emptive ở cách phân loại slide 23 không tự đồng nghĩa Cognitive.</p>' + trap('Dự báo không tự là quyết định tối ưu; một tương quan chưa đủ chứng minh nguyên nhân.')),
  card('Modern application & data architecture', 'modern-applications-data-architecture', '4–9',
    table(['Kiến trúc', 'Hệ quả dữ liệu'], [['Modular monolith', 'Tách module/schema, vận hành đơn giản'], ['Microservices', 'Service sở hữu dữ liệu, thêm đồng bộ liên service'], ['Event-driven', 'Append-only log, consumers độc lập'], ['Native AI / RAG', 'Retrieval + dữ liệu nghiệp vụ + LLM']]) +
    '<p><b>Tách storage/compute:</b> nhiều engine truy cập nền lưu trữ chung; cân bằng hiệu năng, tính linh hoạt và chi phí. Metadata, policy và quality vẫn cần quản lý thống nhất.</p>' + trap('Các lựa chọn kiến trúc không phải các bước của một pipeline. RAG cần retrieval đúng dữ liệu, không chỉ một LLM.')));
insertAfter('3', 'SQL / NoSQL / NewSQL',
  card('Partition key, clustering key & locality', 'data-indexing-processing-optimization', '37–56',
    '<p><b>Partition key:</b> quyết định partition chứa dữ liệu. <b>Clustering key:</b> thứ tự trong partition theo mô hình wide-column ở bài học. Query-driven design phải tránh hot partition.</p>' +
    table(['Lọc / kiểu dữ liệu', 'Công cụ cần cân nhắc'], [['Array/JSON/full-text', 'GIN theo khả năng DBMS'], ['Spatial/range', 'GiST theo operator class'], ['Tương quan với thứ tự vật lý', 'BRIN và tóm tắt block ranges'], ['File/partition có stats', 'Pruning bằng partition value, min/max']]) +
    trap('Giữ locality giúp giảm data transfer. Index không chọn thay được partition key và không loại bỏ mọi skew.')));
insertAfter('3', 'MapReduce: key quyết định đường đi',
  card('Map/Reduce sizing và secondary sort', 'mapreduce-model', '100–110',
    eq('Nếu 1 split/block thì M = Σ⌈FileSizeᵢ / BlockSize⌉<br>R ≈ 0,95NC hoặc 1,75NC') +
    '<p>N = số nodes; C = số containers/node theo mô hình slide. R là gợi ý kinh nghiệm, không phải số reducer tối ưu hay số task chạy đồng thời.</p><p>Combiner tổng hợp cục bộ, có thể đổi lượng dữ liệu shuffle nhưng phải giữ nguyên kết quả cuối.</p><p><b>Secondary sort:</b> partitioner chọn reducer; sort comparator chọn thứ tự; grouping comparator chọn nhóm.</p>' + trap('Output nhiều reducers không mặc định được sắp xếp toàn cục. Đổi TB/MB thập phân sang TiB/MiB phải nói rõ.')));

insertAfter('3.5', 'Blocking factor: làm tròn đúng',
  card('File block allocation & I/O unit', 'physical-storage-record-organization', '4–18',
    '<p>Disk đọc cả block vào buffer. <b>Block pointer:</b> tới block; <b>record pointer:</b> tới record. Spanned record có thể cần nhiều data-block reads.</p>' +
    table(['Allocation', 'Ưu / chi phí'], [['Contiguous', 'Tuần tự & random tốt; khó mở rộng'], ['Linked', 'Mở rộng dễ; random phải lần con trỏ'], ['Cluster/extent', 'Nhóm block liên tiếp rồi liên kết các nhóm'], ['Indexed allocation', 'Index block chứa các block pointers']]) +
    trap('Indexed allocation của file khác database index trên thuộc tính. Fixed-length record size chưa tính padding/header nếu đề chưa nêu.')));
insertAfter('3.5', 'Tính một tầng index',
  card('Primary và secondary key theo mô hình cost', 'single-level-ordered-indexes', '31–42',
    '<p>Đặt b là data blocks, r là records, V là bytes/key và P là bytes/pointer. Cùng vùng block B, capacity entry cố định là fᵢ = ⌊B/(V+P)⌋.</p>' +
    table(['Chỉ mục', 'Entries / blocks / key lookup'], [['Primary sparse', 'nᵢ = b; bᵢ = ⌈b/fᵢ⌉'], ['Secondary dense key', 'nᵢ = r; bᵢ = ⌈r/fᵢ⌉']]) +
    '<p>Binary search một tầng có cost xấp xỉ ⌈log₂bᵢ⌉ cộng data fetch. Index nhiều tầng tìm qua một block mỗi tầng, cộng data fetch. Root hay tầng đã cache được trừ theo đề.</p>' + trap('Một tầng dùng binary search trên index file; đa tầng là một block mỗi tầng. Đừng trộn hai công thức.')),
  card('Secondary non-key & pointer buckets', 'single-level-ordered-indexes', '43–50',
    '<p>Non-key có thể dùng duplicate entries, variable-length pointer lists hoặc tầng gián tiếp. Không mặc định luôn dense hay mỗi distinct value chỉ tốn một data I/O.</p>' +
    eq('Nếu phân bố đều, nhóm có g = r/D records<br>Pointer capacity = ⌊(B−Pᵦ)/Pᵣ⌋<br>Pointer blocks/nhóm = ⌈g/capacity⌉') +
    '<p>Đọc record đầu cần index search, một pointer block và một data block. Đọc cả nhóm phải cộng mọi pointer blocks cần đi qua cùng data blocks phân biệt thực sự phải đọc.</p>' + trap('Cache hoặc nhiều records chung block có thể giảm physical I/O. Không mặc định một record luôn cần một physical read riêng.')));
insertAfter('3.5', 'LSM-tree: ghi, merge & đánh đổi',
  card('R-tree: MBR, overlap & refinement', 'r-tree', '85–87',
    eq('MBR = (x<sub>min</sub>, y<sub>min</sub>, x<sub>max</sub>, y<sub>max</sub>)') +
    '<p>Internal entries chứa bounding rectangles + tree pointers; leaf entries dẫn tới đối tượng. Query xét mọi MBR có thể phù hợp, không chỉ một nhánh.</p><p><b>Filtering:</b> loại đối tượng chắc chắn không khớp bằng MBR. <b>Refinement:</b> kiểm tra hình học thật của ứng viên.</p><p><b>Overlap:</b> tăng số nhánh và I/O. R+-tree tránh overlap nội thất vùng internal bằng cách có thể lặp tham chiếu đối tượng; R*-tree là biến thể được nêu trong bài.</p>' + trap('MBR giao vùng query chưa đủ để kết luận đối tượng hình học thật giao vùng đó.')));
insertAfter('3.5', 'Bloom: membership & xác suất',
  card('Hash vs. Bloom vs. Bitmap', 'hash-index-bloom-filter', '88–95',
    table(['Cấu trúc', 'Vai trò'], [['Hash index', 'Tìm dữ liệu theo equality; cần xử lý collision'], ['Bloom filter', 'Kiểm tra membership xác suất; không trả record'], ['B+-tree', 'Equality, range và thứ tự key'], ['Bitmap (Part 10)', 'Tập record IDs theo giá trị; bitwise conditions']]) +
    '<p>True positive là báo có và key thật sự có. False positive là báo có nhưng key vắng. Có bit 0 giúp kết luận true negative khi filter được dựng đúng.</p>' + trap('Bloom khác bitmap index: bit Bloom là vị trí hash, không phải record ID. Hash equality không tự phục vụ range.')));
insertAfter('3.5', 'Query optimization: giữ semantics',
  card('Rewrite SQL: EXISTS và số bản ghi', 'query-performance-improvement', '112–115',
    '<p>EXISTS kiểm sự tồn tại. JOIN thường giữ một dòng cho mỗi match, chỉ tương đương khi không làm đổi multiplicity cần giữ.</p><p>Đếm entity thỏa điều kiện dùng EXISTS, semijoin hoặc tập khóa phân biệt. Đếm dòng JOIN có thể đếm các matches thay vì số entity.</p>' +
    trap('JOIN có thể nhân bản hàng nếu bên phải có nhiều matches. NOT IN và NOT EXISTS còn phụ thuộc NULL; giữ projection, duplicates, predicates và keys khi chứng minh tương đương.')));

insertAfter('4', 'Ứng dụng hiện đại: bắt đầu từ yêu cầu',
  card('4 kiểu modern application', 'modern-database-applications', '4–6',
    table(['Mô hình', 'Dữ liệu & đánh đổi'], [['Modular monolith', 'Single DB, isolated schemas; triển khai gọn'], ['Decoupled microservices', 'Database-per-service; scale/deploy độc lập, khó đồng bộ'], ['Event-driven', 'Append-only event log, CQRS; consumers độc lập'], ['Native AI / RAG', 'Retrieval + operational/vector stores + LLM']]) +
    '<p><b>Multi-workload:</b> orders/payments cần transactions; IoT cần high ingest/time-series; social cần graph/search/ranking. Lựa chọn phải dựa trên query shape và tiêu chí đo được.</p>' + trap('Một ứng dụng có thể kết hợp nhiều mô hình. Không nối bốn lựa chọn này thành bốn bước tuần tự.')));
insertAfter('4', 'Batch / CDC / Streaming',
  card('Event time, state & dữ liệu đến trễ', 'batch-cdc-streaming', '13',
    table(['Khái niệm', 'Vai trò'], [['Event time', 'Thời điểm sự kiện thực sự xảy ra'], ['Window', 'Phạm vi gom nhóm sự kiện'], ['State', 'Thông tin giữ qua các lần xử lý'], ['Watermark', 'Ước lượng tiến độ event time để xử lý late data'], ['Out-of-order / late', 'Thứ tự đến khác thứ tự xảy ra / đến trễ theo chính sách'], ['Backpressure', 'Kiểm soát luồng khi consumer không theo kịp']]) +
    trap('Watermark không bảo đảm mọi event đến đúng hạn. Nêu chính sách late events, replay và sink. DLQ cách ly event lỗi.')));
insertAfter('4', 'Medallion & các lớp Lakehouse',
  card('Storage ≠ file format ≠ table format', 'lakehouse-medallion-architecture', '14',
    table(['Lớp', 'Vai trò'], [['Object storage', 'S3/ADLS/GCS chứa files'], ['Parquet', 'File format dạng cột'], ['Iceberg / Delta / Hudi', 'Quản lý bảng: metadata, snapshots, ACID commits'], ['Spark / Trino / Flink', 'Compute/query engine'], ['Catalog & governance', 'Quản lý metadata, policy và tương tác giữa engines']]) +
    '<p><b>Compute/storage tách rời:</b> thay đổi tài nguyên xử lý không bắt buộc nhân bản toàn bộ dữ liệu. Open format vẫn cần concurrency, compaction và engine compatibility.</p>' + trap('Bronze/Silver/Gold là tầng chất lượng; storage/table/compute là lớp chức năng. Hai cách phân tầng không đồng nghĩa nhau.')));



export const knowledgeChapters = notableChapters.map(chapter => ({
  number: chapter.number,
  cards: chapter.pages.flatMap(page => page.columns.flat()).map((card, i) => ({
    ...card, id: `knowledge-${i + 1}`, kind: 'knowledge',
  })),
}));
