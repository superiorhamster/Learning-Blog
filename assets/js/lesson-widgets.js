// Small, local teaching simulations. Loaded only for lessons that contain widgets.
import { blockingLayout, singleLevelCost, multilevelCost, bloomExample, bloomProbability, bitmapCustomers, bitmapQuery, buildIndexTree } from './indexing-models.js';
import { regressionLosses, binaryClassificationLosses, softmaxCrossEntropy, confusionMetrics, activationStats, conv2dStats, attentionStats, boxIouAndDice, kvCacheStats } from './dl-models.js';
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function attributeClosure(attributes, dependencies) {
  const result = new Set(attributes);
  const steps = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const [left, right] of dependencies) {
      if (![...left].every((a) => result.has(a))) continue;
      const added = [...right].filter((a) => !result.has(a));
      if (!added.length) continue;
      added.forEach((a) => result.add(a));
      steps.push({ dependency: `${left} → ${right}`, added, closure: [...result].sort() });
      changed = true;
    }
  }
  return { attributes: [...result].sort(), steps };
}

export function naturalJoin(left, right) {
  if (!left.length || !right.length) return [];
  const common = Object.keys(left[0]).filter((k) => Object.hasOwn(right[0], k));
  const rows = left.flatMap((a) => right.filter((b) => common.every((k) => a[k] === b[k])).map((b) => ({ ...a, ...b })));
  const keys = [...new Set(rows.flatMap(Object.keys))].sort();
  return [...new Map(rows.map((row) => [JSON.stringify(keys.map((k) => row[k])), row])).values()];
}

export function aggregateRows(rows, dimension, measure) {
  const groups = new Map();
  for (const row of rows) groups.set(row[dimension], (groups.get(row[dimension]) || 0) + Number(row[measure]));
  return [...groups].map(([name, value]) => ({ name, value }));
}

export function partitionCounts(years) {
  const count = Math.max(1, Math.min(10, Math.trunc(Number(years) || 1)));
  return { total: 10_000_000, pruned: count * 1_000_000, reduction: (10 - count) * 10 };
}

function table(headers, rows, caption = '') {
  return `<div class="lesson-table-scroll"><table>${caption ? `<caption>${escapeHtml(caption)}</caption>` : ''}<thead><tr>${headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function select(label, name, options) {
  return `<label class="lesson-widget-field"><span>${label}</span><select name="${name}">${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></label>`;
}

function mount(root, controls, render) {
  const body = root.querySelector('[data-widget-body]');
  body.innerHTML = `<div class="lesson-widget-controls">${controls}</div><div class="lesson-widget-result" aria-live="polite" aria-atomic="true"></div>`;
  const result = body.querySelector('.lesson-widget-result');
  const update = () => render(body, result);
  body.addEventListener('change', update);
  body.addEventListener('input', update);
  update();
  return body;
}

function closureWidget(root) {
  const dependencies = [['AB', 'C'], ['A', 'DE'], ['B', 'M'], ['M', 'GH'], ['D', 'IJ']];
  const controls = `<fieldset><legend>Chọn tập thuộc tính X</legend><div class="lesson-widget-choices">${[...'ABCDEGHIJM'].map((a) => `<label><input type="checkbox" name="attribute" value="${a}"${'AB'.includes(a) ? ' checked' : ''}> ${a}</label>`).join('')}</div></fieldset><button type="button" data-reset>Đặt lại</button>`;
  const body = mount(root, controls, (host, result) => {
    const selected = [...host.querySelectorAll('input:checked')].map((x) => x.value);
    const closure = attributeClosure(selected, dependencies);
    result.innerHTML = `<p><strong>(${escapeHtml(selected.join('') || '∅')})⁺ = {${closure.attributes.join(', ')}}</strong></p>${table(['FD được áp dụng', 'Thêm', 'Bao đóng'], closure.steps.map((s) => [s.dependency, s.added.join(', '), s.closure.join(', ')]))}${closure.steps.length ? '' : '<p>Không có FD nào thêm thuộc tính mới.</p>'}`;
  });
  body.querySelector('[data-reset]').addEventListener('click', () => {
    body.querySelectorAll('input').forEach((input) => { input.checked = false; });
    body.dispatchEvent(new Event('change'));
  });
}

function mappingWidget(root) {
  mount(root, select('Disjointness', 'disjoint', [['d', 'Disjoint'], ['o', 'Overlapping']]) + select('Completeness', 'total', [['t', 'Total'], ['p', 'Partial']]), (host, result) => {
    const disjoint = host.querySelector('[name="disjoint"]').value === 'd';
    const total = host.querySelector('[name="total"]').value === 't';
    const applicable = ['Option 1'];
    if (total) applicable.push('Option 2');
    if (disjoint) applicable.push('Option 3');
    applicable.push('Option 4');
    result.innerHTML = `<p><strong>Có thể áp dụng: ${applicable.join(', ')}.</strong></p>${total && !disjoint ? '<p>Option 2 trong Total Overlap có thể gây dư thừa dữ liệu.</p>' : ''}<p>Option 1 dùng các bảng superclass và subclass, phù hợp với mọi tổ hợp trong bảng của bài học.</p>`;
  });
}

function specializationWidget(root) {
  mount(root, select('Disjointness', 'disjoint', [['d', 'Disjoint'], ['o', 'Overlapping']]) + select('Completeness', 'total', [['t', 'Total'], ['p', 'Partial']]), (host, result) => {
    const disjoint = host.querySelector('[name="disjoint"]').value === 'd';
    const total = host.querySelector('[name="total"]').value === 't';
    const meaning = total ? (disjoint ? 'Đúng một subclass' : 'Ít nhất một subclass') : (disjoint ? 'Không hoặc một subclass' : 'Không, một hoặc nhiều subclass');
    result.innerHTML = `<p><strong>Mỗi entity của superclass: ${meaning}.</strong></p>${table(['Ký hiệu', 'Ý nghĩa'], [[disjoint ? 'd' : 'o', disjoint ? 'Không đồng thời thuộc nhiều subclass' : 'Có thể đồng thời thuộc nhiều subclass'], [total ? 'Đường đôi' : 'Đường đơn', total ? 'Bắt buộc thuộc ít nhất một subclass' : 'Có thể không thuộc subclass nào']])}`;
  });
}

function scdWidget(root) {
  const customer = root.dataset.example === 'customer';
  const name = customer ? 'C001' : 'IntelliKidz';
  const before = customer ? 'TP.HCM' : 'Education';
  const after = customer ? 'Hà Nội' : 'Strategy';
  mount(root, select('SCD Type', 'scd', [['0', 'Type 0 – Giữ nguyên'], ['1', 'Type 1 – Ghi đè'], ['2', 'Type 2 – Thêm dòng'], ['3', 'Type 3 – Thêm cột']]), (host, result) => {
    const type = host.querySelector('select').value;
    let headers = ['Surrogate Key', customer ? 'Customer' : 'Product', 'Giá trị'];
    let rows = [['SK cũ', name, type === '1' ? after : before]];
    let note = 'Giữ nguyên giá trị ban đầu; không ghi nhận thay đổi này.';
    if (type === '1') note = 'Ghi đè giá trị hiện tại, không lưu phiên bản lịch sử của thuộc tính này.';
    if (type === '2') {
      headers.push('Current');
      rows = [['SK cũ', name, before, 'No'], ['SK mới', name, after, 'Yes']];
      note = 'Tạo phiên bản mới với surrogate key mới. Fact lịch sử tiếp tục tham chiếu phiên bản có hiệu lực tại thời điểm giao dịch.';
    }
    if (type === '3') {
      headers = ['Surrogate Key', customer ? 'Customer' : 'Product', 'Prior Value', 'Current Value'];
      rows = [['SK cũ', name, before, after]];
      note = 'Cùng một dòng, thêm cột để giữ giá trị trước đó; lịch sử bị giới hạn bởi số cột đã thiết kế.';
    }
    result.innerHTML = `<p>${escapeHtml(name)}: ${escapeHtml(before)} → ${escapeHtml(after)}.</p>${table(headers, rows)}<p>${note}</p><p class="lesson-visual-note">SK cũ / SK mới là ký hiệu minh họa khóa, không phải giá trị khóa bổ sung từ nguồn.</p>`;
  });
}

function normalFormWidget(root) {
  const yesNo = [['yes', 'Có'], ['no', 'Không']];
  mount(root,
    select('Thuộc tính có giá trị nguyên tử?', 'atomic', yesNo) +
    select('Có partial FD của non-prime vào candidate key?', 'partial', [['no', 'Không'], ['yes', 'Có']]) +
    select('Mọi FD không tầm thường X → a có X là superkey hoặc a là prime?', 'third', yesNo) +
    select('Mọi determinant của FD không tầm thường đều là superkey?', 'bcnf', yesNo),
    (host, result) => {
      const get = (name) => host.querySelector(`[name="${name}"]`).value === 'yes';
      let form = 'BCNF';
      if (!get('atomic')) form = 'Chưa đạt 1NF';
      else if (get('partial')) form = '1NF';
      else if (!get('third')) form = '2NF';
      else if (!get('bcnf')) form = '3NF';
      const inconsistent = get('atomic') && ((get('partial') && get('third')) || (get('bcnf') && (!get('third') || get('partial'))));
      result.innerHTML = inconsistent
        ? '<p><strong>Các lựa chọn đang mâu thuẫn.</strong> BCNF kéo theo 3NF; 3NF kéo theo 2NF. Hãy kiểm tra lại các FD và toàn bộ candidate keys.</p>'
        : `<p><strong>Dạng chuẩn cao nhất trong phạm vi 1NF–BCNF: ${form}.</strong></p><p>Kết quả dựa trên các tính chất bạn đã xác định từ toàn bộ candidate keys và các FD liên quan.</p>`;
    });
}

function joinWidget(root) {
  const source = [{ Student: 'An', Course: 'Database', Instructor: 'John' }, { Student: 'Bình', Course: 'Database', Instructor: 'Mark' }];
  mount(root, select('Phân rã TEACH', 'decomposition', [['lossy', 'Decomposition 1: SC và IC'], ['lossless', 'Decomposition 2: SI và IC']]), (host, result) => {
    const lossless = host.querySelector('select').value === 'lossless';
    const left = source.map((r) => lossless ? { Student: r.Student, Instructor: r.Instructor } : { Student: r.Student, Course: r.Course });
    const right = source.map(({ Instructor, Course }) => ({ Instructor, Course }));
    const joined = naturalJoin(left, right);
    const spurious = joined.filter((r) => !source.some((s) => Object.keys(s).every((k) => s[k] === r[k])));
    result.innerHTML = `<p><strong>${source.length} tuple gốc → ${joined.length} tuple sau JOIN; ${spurious.length} tuple giả.</strong></p>${table(Object.keys(left[0]), left.map(Object.values), 'R1')}${table(['Instructor', 'Course'], right.map((r) => [r.Instructor, r.Course]), 'R2')}${table(['Student', 'Course', 'Instructor', 'Đánh giá'], joined.map((r) => [r.Student, r.Course, r.Instructor, spurious.includes(r) ? 'Tuple giả' : 'Tuple gốc']), 'Natural JOIN')}<p>${lossless ? 'Giao là Instructor, xác định R2 nhờ I → C: lossless join.' : 'Giao là Course, không là superkey của hai relation: phát sinh spurious tuples.'} Cả hai phép phân rã trong ví dụ đều không bảo toàn SC → I.</p>`;
  });
}

function partitionWidget(root) {
  mount(root, '<label class="lesson-widget-field"><span>Số năm cần truy vấn (1–10)</span><input name="years" type="range" min="1" max="10" step="1" value="1"></label>', (host, result) => {
    const years = Number(host.querySelector('input').value);
    const counts = partitionCounts(years);
    result.innerHTML = `<p><strong>${years} năm: giảm ${counts.reduction}% số record cần xét.</strong></p>${table(['Không pruning', 'Có partition pruning'], [[counts.total.toLocaleString('vi-VN'), counts.pruned.toLocaleString('vi-VN')]])}<p>Mô hình lý tưởng: 10 triệu record phân bố đều trong 10 partition theo năm. Đây không phải benchmark.</p>`;
  });
}

function retryWidget(root) {
  mount(root, '<label class="lesson-widget-field"><span>Số lần chạy lại (0–5)</span><input name="retry" type="range" min="0" max="5" step="1" value="0"></label>', (host, result) => {
    const retries = Number(host.querySelector('input').value);
    result.innerHTML = `<p>Cùng một lô <strong>100 đơn hàng</strong>, chạy lại ${retries} lần.</p>${table(['Không idempotency', 'Có idempotency'], [[100 * (retries + 1), 100]])}<p>Idempotency tránh nhân đôi kết quả khi retry; không tự bảo đảm toàn bộ pipeline không mất dữ liệu.</p>`;
  });
}

function olapWidget(root) {
  const products = ['Books', 'Games', 'CDs', 'DVDs'];
  const values = [[21, 10, 18, 35], [27, 14, 11, 30], [26, 12, 35, 32], [14, 20, 47, 31]];
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  mount(root, select('Phép toán trên mặt cắt Paris', 'operation', [['original', 'Dữ liệu gốc'], ['pivot', 'Pivot'], ['slice', 'Slice: Q1'], ['dice', 'Dice: Q1/Q2 × Books/Games'], ['rollup', 'Roll-up: tổng các quý']]), (host, result) => {
    const mode = host.querySelector('select').value;
    let headers = ['Time', ...products];
    let rows = values.map((v, i) => [quarters[i], ...v]);
    if (mode === 'pivot') { headers = ['Product', ...quarters]; rows = products.map((p, i) => [p, ...values.map((v) => v[i])]); }
    if (mode === 'slice') rows = [rows[0]];
    if (mode === 'dice') { headers = ['Time', ...products.slice(0, 2)]; rows = rows.slice(0, 2).map((r) => r.slice(0, 3)); }
    if (mode === 'rollup') rows = [['Tổng các quý', ...products.map((_, i) => values.reduce((total, row) => total + row[i], 0))]];
    result.innerHTML = table(headers, rows) + '<p>Dữ liệu là mặt cắt Store = Paris đã có trong bảng của bài. Pivot chỉ đổi cách bố trí; roll-up mới tổng hợp measure.</p>';
  });
}

const sales = [
  { type: 'Electronics', region: 'South', quantity: 2, value: 20 },
  { type: 'Accessories', region: 'South', quantity: 5, value: 5 },
  { type: 'Electronics', region: 'North', quantity: 3, value: 30 },
  { type: 'Electronics', region: 'South', quantity: 4, value: 40 },
  { type: 'Accessories', region: 'South', quantity: 8, value: 8 },
];

function salesWidget(root) {
  mount(root, select('Measure', 'measure', [['value', 'Sold Value'], ['quantity', 'Sold Quantity']]) + select('Dimension', 'dimension', [['type', 'Product Type'], ['region', 'Region']]), (host, result) => {
    const measure = host.querySelector('[name="measure"]').value;
    const dimension = host.querySelector('[name="dimension"]').value;
    const rows = aggregateRows(sales, dimension, measure);
    result.innerHTML = table([dimension === 'type' ? 'Product Type' : 'Region', measure === 'value' ? 'Sold Value' : 'Sold Quantity'], rows.map((r) => [r.name, r.value])) + `<p><strong>Total: ${rows.reduce((total, r) => total + r.value, 0)}.</strong> Tổng hợp từ đúng 5 dòng dữ liệu minh họa trong Case Study.</p>`;
  });
}

function etlWidget(root) {
  mount(root, select('Thứ tự xử lý', 'mode', [['etl', 'ETL'], ['elt', 'ELT']]), (host, result) => {
    const elt = host.querySelector('select').value === 'elt';
    result.innerHTML = `<p><strong>${elt ? 'Extract → Load raw data → Transform tại hệ thống đích' : 'Extract → Transform tại staging → Load dữ liệu đã chuẩn hóa'}.</strong></p>${table(['Order ID', 'Source Amount', elt ? 'Raw trong target' : 'Sau transform', 'Giá trị đã chuẩn hóa'], [['001', '100 USD', elt ? '100 USD' : 100, 100], ['002', '200 USD', elt ? '200 USD' : 200, 200]])}<p>Giữ nguyên ví dụ đơn hàng trong chat; khác biệt chính là vị trí và thời điểm transform.</p>`;
  });
}

function anomalyWidget(root) {
  const names = ['John', 'Joyce', 'Ramesh', 'Franklin'];
  const body = mount(root, select('Quan sát', 'mode', [['update', 'Modification Anomaly'], ['delete', 'Deletion Anomaly']]) + '<button type="button" data-reset>Đặt lại</button>', () => {});
  let rows = names.map((name) => ({ name, updated: false }));
  const result = body.querySelector('.lesson-widget-result');
  function render() {
    const deleting = body.querySelector('select').value === 'delete';
    result.innerHTML = table(['Employee', 'Dnumber', 'Dname', 'Thao tác'], rows.map((r, i) => [r.name, 5, r.updated ? 'Research & Development' : 'Research', i]));
    result.querySelectorAll('tbody tr').forEach((tr, i) => {
      const cell = tr.lastElementChild;
      cell.textContent = '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = deleting ? `Xóa ${rows[i].name}` : `Cập nhật ${rows[i].name}`;
      btn.disabled = !deleting && rows[i].updated;
      btn.addEventListener('click', () => { if (deleting) rows.splice(i, 1); else rows[i].updated = true; render(); });
      cell.appendChild(btn);
    });
    const message = document.createElement('p');
    message.textContent = deleting ? (rows.length ? `Còn ${rows.length} nhân viên: vẫn giữ được thông tin phòng ban Research.` : 'Xóa nhân viên cuối cùng làm mất luôn thông tin phòng ban 5 trong relation này.') : `Đã cập nhật ${rows.filter((r) => r.updated).length}/${rows.length} tuple. Chỉ sửa một phần sẽ tạo tên phòng ban không nhất quán.`;
    result.appendChild(message);
  }
  body.addEventListener('change', () => { rows = names.map((name) => ({ name, updated: false })); render(); });
  body.querySelector('[data-reset]').addEventListener('click', () => { rows = names.map((name) => ({ name, updated: false })); render(); });
  render();
}

export function hdfsStorage(fileMB, blockMB, replication) {
  const values = [fileMB, blockMB, replication].map(Number);
  const [size, block, copies] = values;
  if (!values.every(Number.isFinite) || size < 0 || block <= 0 || !Number.isInteger(copies) || copies < 1) return null;
  const blocks = Math.ceil(size / block);
  return { blocks, replicas: blocks * copies, lastBlockMB: blocks ? size - (blocks - 1) * block : 0, storageMB: size * copies };
}

export function mapReduceCharacters(splits, combine = false) {
  const mapped = splits.map((split) => {
    const chars = String(split).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 40).split('');
    if (!combine) return chars.map((key) => [key, 1]);
    const counts = new Map();
    for (const key of chars) counts.set(key, (counts.get(key) || 0) + 1);
    return [...counts];
  });
  const groups = new Map();
  for (const [key, value] of mapped.flat()) {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(value);
  }
  const grouped = [...groups].sort(([a], [b]) => a.localeCompare(b));
  return { mapped, grouped, output: grouped.map(([key, values]) => [key, values.reduce((a, b) => a + b, 0)]), pairs: mapped.flat().length };
}

export function executionTiming(seconds) {
  const time = Math.max(0, Math.min(12, Math.trunc(Number(seconds) || 0)));
  const batch = Math.floor(time / 4) * 4;
  return { time, batch, pending: time - batch, stream: time };
}

export function mapReduceSizing(tb, blockMB, nodes, containers) {
  const values = [tb, blockMB, nodes, containers].map(Number);
  if (!values.every(Number.isFinite) || values.some((v) => v <= 0) || !Number.isInteger(values[2]) || !Number.isInteger(values[3])) return null;
  return { maps: Math.ceil(values[0] * 1024 * 1024 / values[1]), reducers095: Math.max(1, Math.round(values[2] * values[3] * 0.95)), reducers175: Math.max(1, Math.round(values[2] * values[3] * 1.75)) };
}

const streamBatches = [['cat dog', 'dog dog'], ['owl cat'], ['dog', 'owl']];
export function streamingWordCounts(step) {
  const counts = new Map();
  const limit = Math.max(0, Math.min(3, Math.trunc(Number(step) || 0)));
  for (const batch of streamBatches.slice(0, limit)) {
    for (const line of batch) for (const word of line.split(/\s+/)) counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}

function numericField(label, name, value, min, step = 1) {
  return `<label class="lesson-widget-field"><span>${escapeHtml(label)}</span><input name="${name}" type="number" value="${value}" min="${min}" step="${step}" required></label>`;
}

function linearScalingWidget(root) {
  mount(root, select('Số node', 'nodes', [1, 2, 4, 8].map((n) => [n, `${n} node`])), (host, result) => {
    const nodes = Number(host.querySelector('select').value);
    result.innerHTML = table(['Nodes', 'Ideal throughput (records/giây)'], [[nodes, nodes * 1000]]) + '<p>Mô hình lý tưởng; không bao gồm network overhead, data skew hay chi phí đồng bộ.</p>';
  });
}

function executionTimingWidget(root) {
  mount(root, '<label class="lesson-widget-field"><span>Thời gian mô phỏng (giây)</span><input name="seconds" type="range" min="0" max="12" value="0" step="1"></label>', (host, result) => {
    const state = executionTiming(host.querySelector('input').value);
    result.innerHTML = `<p><strong>t = ${state.time}s.</strong> Đã phát sinh ${state.time} event.</p>${table(['Mô hình', 'Đã xử lý', 'Đang chờ'], [['Batch — mỗi 4 giây', state.batch, state.pending], ['Stream / Transaction — xử lý ngay trong ví dụ', state.stream, 0]])}<p>Đây là mô hình thời điểm kích hoạt; không phải phép đo latency hay bảo đảm xử lý tức thời trong thực tế.</p>`;
  });
}

function transactionWidget(root) {
  let committed = [1_000_000, 500_000];
  let draft = [...committed];
  let stage = 'idle';
  const body = mount(root, '<button type="button" data-action="begin">BEGIN</button><button type="button" data-action="debit">Debit A</button><button type="button" data-action="commit">Credit B + COMMIT</button><button type="button" data-action="rollback">ROLLBACK</button><button type="button" data-action="reset">Đặt lại</button>', () => {});
  const result = body.querySelector('.lesson-widget-result');
  function render() {
    const money = (n) => n.toLocaleString('vi-VN') + 'đ';
    result.innerHTML = table(['Trạng thái', 'Tài khoản A', 'Tài khoản B', 'Tổng'], [['Đã commit', ...committed.map(money), money(committed[0] + committed[1])], ['Bản nháp trong transaction', ...draft.map(money), money(draft[0] + draft[1])]]) + `<p>${stage === 'debit' ? 'Đã trừ A trong bản nháp. Credit B và COMMIT để công bố thay đổi nguyên tử, hoặc ROLLBACK để hủy. Các giao dịch khác không đọc bản nháp này trong mô phỏng.' : stage === 'begin' ? 'Transaction đã bắt đầu; chưa thay đổi số dư.' : 'Không có transaction đang mở.'}</p>${draft[0] < 200000 && stage === 'begin' ? '<p>Số dư A không đủ để chuyển thêm 200.000đ.</p>' : ''}`;
    for (const button of body.querySelectorAll('[data-action]')) {
      const action = button.dataset.action;
      button.disabled = action === 'begin' ? stage !== 'idle' : action === 'debit' ? stage !== 'begin' || draft[0] < 200000 : action === 'commit' ? stage !== 'debit' : action === 'rollback' ? stage === 'idle' : false;
    }
  }
  body.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (action === 'reset') { committed = [1_000_000, 500_000]; draft = [...committed]; stage = 'idle'; }
    if (action === 'begin') { draft = [...committed]; stage = 'begin'; }
    if (action === 'debit') { draft[0] -= 200000; stage = 'debit'; }
    if (action === 'commit') { draft[1] += 200000; committed = [...draft]; stage = 'idle'; }
    if (action === 'rollback') { draft = [...committed]; stage = 'idle'; }
    render();
  });
  render();
}

function hdfsStorageWidget(root) {
  mount(root, numericField('File Size (MB)', 'file', 500, 0, 'any') + select('Block Size (MB)', 'block', [128, 64, 256, 512].map((n) => [n, `${n} MB`])) + select('Replication Factor', 'replication', [3, 1, 2, 4, 5].map((n) => [n, `${n}`])), (host, result) => {
    const input = host.querySelector('input');
    const sizes = hdfsStorage(input.value, host.querySelector('[name="block"]').value, host.querySelector('[name="replication"]').value);
    result.innerHTML = !input.validity.valid || !sizes ? '<p>Nhập kích thước file hợp lệ, lớn hơn hoặc bằng 0 MB.</p>' : table(['Logical Blocks', 'Physical Block Replicas', 'Last Block (MB)', 'Data Storage (MB)'], [[sizes.blocks, sizes.replicas, sizes.lastBlockMB, sizes.storageMB]]) + '<p>Dung lượng dữ liệu = kích thước file × số bản sao; không làm tròn dung lượng block cuối.</p>';
  });
}

function mapReduceWidget(root) {
  const inputs = ['BAB', 'DAD', 'CAD'].map((v, i) => `<label class="lesson-widget-field"><span>Split ${i + 1}</span><input name="split" value="${v}" maxlength="100" autocomplete="off" spellcheck="false"></label>`).join('');
  mount(root, inputs + '<label><input name="combine" type="checkbox"> Sử dụng Combiner</label>' + select('Giai đoạn', 'phase', [['map', 'Map'], ['shuffle', 'Shuffle & Sort'], ['reduce', 'Reduce']]), (host, result) => {
    const computation = mapReduceCharacters([...host.querySelectorAll('[name="split"]')].map((el) => el.value), host.querySelector('[name="combine"]').checked);
    const phase = host.querySelector('select').value;
    let output = table(['Mapper', 'Output pairs'], computation.mapped.map((pairs, i) => [`Map ${i + 1}`, pairs.map(([k, v]) => `(${k}, ${v})`).join(', ') || '∅']));
    if (phase === 'shuffle') output = table(['Key', 'Values'], computation.grouped.map(([k, v]) => [k, `[${v.join(', ')}]`]));
    if (phase === 'reduce') output = table(['Key', 'SUM'], computation.output);
    result.innerHTML = `<p><strong>${computation.mapped.flat().reduce((n, [, v]) => n + v, 0)} ký tự → ${computation.pairs} cặp truyền qua shuffle → ${computation.output.length} key.</strong></p>${output}<p>Chỉ xử lý A–Z, chuyển thành chữ hoa và lấy tối đa 40 ký tự hợp lệ mỗi split. Combiner thay đổi số cặp trung gian, giữ nguyên tổng cuối.</p>`;
  });
}

function mapReduceSizingWidget(root) {
  mount(root, numericField('Input Size (TB, nhị phân)', 'tb', 10, 0.001, 'any') + select('Block Size (MB, nhị phân)', 'block', [128, 64, 256, 512].map((n) => [n, `${n} MB`])) + numericField('Number of Nodes', 'nodes', 1, 1) + numericField('Containers per Node', 'containers', 1, 1), (host, result) => {
    const get = (name) => host.querySelector(`[name="${name}"]`).value;
    const sizing = mapReduceSizing(get('tb'), get('block'), get('nodes'), get('containers'));
    result.innerHTML = !sizing || [...host.querySelectorAll('input')].some((el) => !el.validity.valid) ? '<p>Nhập dung lượng dương và số node / container là số nguyên dương.</p>' : table(['Estimated Map Tasks', 'Reducers — 0,95 × N × C', 'Reducers — 1,75 × N × C'], [[sizing.maps.toLocaleString('vi-VN'), sizing.reducers095, sizing.reducers175]]) + '<p>N và C ban đầu bằng 1 để bạn tự điều chỉnh. Số reducer làm tròn, tối thiểu 1; đây là hướng dẫn minh họa, không phải cấu hình tối ưu tự động.</p>';
  });
}

function processingSemanticsWidget(root) {
  mount(root, select('Processing semantics', 'semantics', [['most', 'At-most-once'], ['least', 'At-least-once'], ['exact', 'Exactly-once']]), (host, result) => {
    const mode = host.querySelector('select').value;
    const rows = mode === 'most' ? [['A', 100], ['B — bị bỏ qua khi phục hồi', 0], ['C', 300]] : mode === 'least' ? [['A', 100], ['B', 200], ['B — phát sinh hiệu ứng lặp', 200], ['C', 300]] : [['A', 100], ['B — một hiệu ứng logic', 200], ['C', 300]];
    result.innerHTML = table(['Event / hiệu ứng minh họa', 'Giá trị'], rows) + `<p><strong>Tổng minh họa: ${rows.reduce((n, [, v]) => n + v, 0)}. Tổng đúng: 600.</strong></p><p>Đây là một tình huống lỗi tại B để minh họa khả năng mất / trùng dữ liệu; không có nghĩa mọi lần chạy đều mất hay trùng. Exactly-once xét hiệu ứng logic trong phạm vi bảo đảm của source, engine và sink.</p>`;
  });
}

function streamingCountWidget(root) {
  let step = 0;
  const body = mount(root, '<button type="button" data-previous>Trigger trước</button><button type="button" data-next>Trigger tiếp theo</button><button type="button" data-reset>Đặt lại</button>', () => {});
  const render = () => {
    body.querySelector('[data-previous]').disabled = step === 0;
    body.querySelector('[data-next]').disabled = step === 3;
    body.querySelector('.lesson-widget-result').innerHTML = `<p><strong>t = ${step}.</strong> ${step ? `Batch mới: ${escapeHtml(streamBatches[step - 1].join(' · '))}` : 'Chưa nhận event.'}</p>${table(['Word', 'Count tích lũy'], streamingWordCounts(step))}<p>Complete mode hiển thị toàn bộ Result Table sau mỗi trigger.</p>`;
  };
  body.querySelector('[data-next]').addEventListener('click', () => { step = Math.min(3, step + 1); render(); });
  body.querySelector('[data-previous]').addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
  body.querySelector('[data-reset]').addEventListener('click', () => { step = 0; render(); });
  render();
}

function dynamodbWidget(root) {
  const data = [['S3', 'abc', '2017...', 'a, b'], ['S3', 'acd', '2017...', 'c'], ['S3', 'cbd', '2017...', 'd, e'], ['RDS', 'xyz', '2017...', 'f'], ['EC2', 'abc', '2017...', 'a, e'], ['EC2', 'xyz', '2017...', 'f']];
  mount(root, select('Operation', 'operation', [['get', 'GetItem — đầy đủ key'], ['query', 'Query — partition và prefix tùy chọn']]) + select('Forum (Partition Key)', 'forum', ['S3', 'RDS', 'EC2'].map((s) => [s, s])) + '<label class="lesson-widget-field"><span>Subject (Sort Key; Query dùng prefix hoặc để trống)</span><input name="subject" value="abc" maxlength="40" autocomplete="off"></label>', (host, result) => {
    const get = host.querySelector('[name="operation"]').value === 'get';
    const subject = host.querySelector('input').value;
    const forum = host.querySelector('[name="forum"]').value;
    const rows = data.filter((r) => r[0] === forum && (get ? r[1] === subject : r[1].startsWith(subject)));
    result.innerHTML = get && !subject ? '<p>GetItem cần đầy đủ Forum và Subject.</p>' : `<p><strong>${rows.length} item.</strong></p>${table(['Forum', 'Subject', 'Date of Last Post', 'Tags'], rows)}<p>Mô phỏng cục bộ trên bảng nguồn, không kết nối AWS.</p>`;
  });
}

function processingEngineWidget(root) {
  const rows = [
    ['Xử lý file lịch sử nhiều TB', 'MapReduce / Spark', 'Distributed Batch Processing'],
    ['Batch ETL phức tạp', 'Spark', 'DAG linh hoạt'],
    ['Iterative Machine Learning', 'Spark', 'Caching và tái sử dụng dữ liệu'],
    ['Distributed SQL Analytics', 'Spark SQL', 'Structured Data Processing'],
    ['Real-time Analytics', 'Spark Structured Streaming / Flink', 'Stream Processing'],
    ['Stateful Streaming độ trễ thấp', 'Flink', 'Stream-oriented Architecture'],
    ['Báo cáo tổng hợp cuối ngày', 'MapReduce / Spark', 'Batch Processing'],
  ];
  mount(root, select('Workload', 'workload', rows.map(([label], i) => [i, label])), (host, result) => {
    const row = rows[Number(host.querySelector('select').value)];
    result.innerHTML = table(['Workload', 'Công nghệ nên xem xét', 'Lý do'], [row]) + '<p>Gợi ý theo nội dung bài học; lựa chọn thực tế còn phụ thuộc workload, phiên bản, tài nguyên và benchmark.</p>';
  });
}

const numberText = (value) => value === null ? 'Không áp dụng' : Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 5 });
const invalidNumbers = (host) => [...host.querySelectorAll('input[type="number"]')].some((input) => !input.validity.valid);
const inputNumber = (host, name) => Number(host.querySelector(`[name="${name}"]`).value);

function blockingFactorWidget(root) {
  mount(root, numericField('Block B (bytes)', 'block', 512, 1) + numericField('Record R (bytes)', 'record', 150, 1) + numericField('Số record r', 'count', 30000, 0), (host, result) => {
    const state = blockingLayout(inputNumber(host, 'block'), inputNumber(host, 'record'), inputNumber(host, 'count'));
    result.innerHTML = !state || invalidNumbers(host) ? '<p>Nhập kích thước nguyên dương và số record nguyên không âm, trong phạm vi số nguyên an toàn.</p>' : table(['bfr', 'Blocks — Unspanned', 'Blocks — Spanned', 'Trống ở block Unspanned đầy nhất (bytes)'], [[state.bfr, numberText(state.unspanned), numberText(state.spanned), numberText(state.unused)]]) + (state.bfr === 0 ? '<p>R > B: một record không vừa block theo cách Unspanned. Spanned vẫn tính theo mô hình bỏ qua con trỏ / metadata.</p>' : '<p>Spanned bỏ qua pointer / metadata; khoảng trống trên đây không phải tổng khoảng trống của toàn file.</p>');
  });
}

function singleIndexWidget(root) {
  mount(root, select('Index Type', 'kind', [['primary', 'Primary'], ['clustering', 'Clustering'], ['secondary', 'Secondary — Key']]) + numericField('Block B (bytes)', 'block', 512, 1) + numericField('Record R (bytes)', 'record', 150, 1) + numericField('Số record r', 'count', 30000, 1) + numericField('Index field V (bytes)', 'value', 9, 1) + numericField('Block pointer P (bytes)', 'pointer', 6, 1) + numericField('Distinct values d — dùng cho Clustering', 'distinct', 125, 1), (host, result) => {
    const kind = host.querySelector('select').value;
    const state = singleLevelCost({ kind, ...Object.fromEntries(['block', 'record', 'count', 'value', 'pointer', 'distinct'].map((name) => [name, inputNumber(host, name)])) });
    result.innerHTML = !state || invalidNumbers(host) ? '<p>Kiểm tra số nguyên dương, kích thước entry / record phải vừa block; với Clustering cần d ≤ r.</p>' : table(['Data bfr', 'Data blocks', 'Entry size', 'Index bfr', 'Index entries', 'Index blocks', 'Cost — record đầu tiên'], [[state.bfr, state.dataBlocks, state.entrySize, state.indexBfr, state.entries, state.indexBlocks, state.firstCost].map(numberText)]) + (state.groupCost !== null ? `<p>Tất cả records của một nhóm: <strong>${numberText(state.groupCost)} block accesses</strong>, giả định phân phối đều và bố trí nhóm theo ví dụ.</p>` : '') + '<p>Theo công thức ước lượng trong slide: ceil(log₂(index blocks)) + 1. Khi chọn Clustering, đổi V thành 4 để tái hiện đúng ví dụ Department ở slide 38; B−P được dùng khi tính data bfr.</p>';
  });
}

function multilevelIndexWidget(root) {
  mount(root, numericField('First-level blocks b₁', 'first', 938, 1) + numericField('Fan-out fo', 'fanout', 32, 1), (host, result) => {
    const state = multilevelCost(inputNumber(host, 'first'), inputNumber(host, 'fanout'));
    result.innerHTML = !state || invalidNumbers(host) ? '<p>Nhập số nguyên dương. Fan-out phải lớn hơn 1 nếu tầng đầu có nhiều block.</p>' : table(['Level (từ dưới lên)', 'Blocks'], state.levels.map((n, i) => [i + 1, numberText(n)])) + `<p><strong>${state.levels.length} tầng · ${numberText(state.total)} index blocks · ${state.cost} block accesses.</strong></p><p>Search đi từ tầng trên xuống; cost = số tầng + 1 data block, chưa tính cache hoặc indirection.</p>`;
  });
}

function compositeIndexWidget(root) {
  const employees = [[1, 'Nam', 'IT', 3000], [2, 'An', 'HR', 2000], [3, 'Minh', 'IT', 5000], [4, 'Hoa', 'HR', 4000], [5, 'Huy', 'IT', 2000], [6, 'Lan', 'HR', 3000]];
  mount(root, select('Predicate', 'predicate', [['dept', "Department = 'IT'"], ['both', "Department = 'IT' AND Salary >= 3000"], ['salary', 'Salary >= 3000']]), (host, result) => {
    const predicate = host.querySelector('select').value;
    const sorted = [...employees].sort((a, b) => a[2].localeCompare(b[2]) || a[3] - b[3]);
    const matches = sorted.map((r) => (predicate === 'salary' || r[2] === 'IT') && (predicate === 'dept' || r[3] >= 3000));
    result.innerHTML = table(['Department', 'Salary', 'ID / Name', 'Khớp điều kiện'], sorted.map((r, i) => [r[2], r[3], `${r[0]} / ${r[1]}`, matches[i] ? 'Có' : 'Không'])) + `<p>${predicate === 'salary' ? 'Không có điều kiện trên cột đầu: không thể mặc định thu hẹp thành một đoạn seek theo Department. Optimizer có thể dùng chiến lược khác hoặc scan index.' : 'Có cột đầu Department: các entry IT nằm cạnh nhau; Salary tiếp tục thu hẹp phạm vi khi có điều kiện.'}</p>`;
    result.querySelectorAll('tbody tr').forEach((row, i) => { row.dataset.match = String(matches[i]); });
  });
}

function bplusOrderWidget(root) {
  mount(root, numericField('Internal Order p (3–10)', 'order', 4, 3) + numericField('Leaf Order p_leaf (2–10)', 'leaf', 3, 2), (host, result) => {
    const p = inputNumber(host, 'order'); const leaf = inputNumber(host, 'leaf');
    result.innerHTML = invalidNumbers(host) || !Number.isInteger(p) || !Number.isInteger(leaf) || p > 10 || leaf > 10 ? '<p>Nhập p trong 3–10 và p_leaf trong 2–10, đều là số nguyên.</p>' : table(['Node', 'Min keys', 'Max keys', 'Min children', 'Max children'], [['Internal — non-root', Math.ceil(p / 2) - 1, p - 1, Math.ceil(p / 2), p], ['Leaf — non-root', Math.ceil(leaf / 2), leaf, '—', '—']]) + '<p>Root là ngoại lệ. Quy ước ở đây dùng p_leaf = số data keys tối đa của leaf theo ví dụ slide 78.</p>';
  });
}

let indexTreeSequence = 0;
function indexTreeWidget(root) {
  const values = (root.dataset.keys || '').split(',').filter(Boolean).map(Number);
  const order = Number(root.dataset.order || 3);
  const leafOrder = root.dataset.treeKind === 'bplus' ? Number(root.dataset.leafOrder) : null;
  const marker = `index-tree-${++indexTreeSequence}`;
  let step = leafOrder ? values.length : 0;
  const body = mount(root, '<button type="button" data-tree-prev>Trước</button><button type="button" data-tree-next>Insert tiếp</button><button type="button" data-tree-last>Bước cuối</button><button type="button" data-tree-reset>Đặt lại</button><button type="button" data-tree-zoom>Phóng to cây</button>', () => {});
  function render() {
    const tree = buildIndexTree(values.slice(0, step), order, leafOrder);
    const result = body.querySelector('.lesson-widget-result');
    body.querySelector('[data-tree-prev]').disabled = step === 0;
    body.querySelector('[data-tree-next]').disabled = step === values.length;
    body.querySelector('[data-tree-last]').disabled = step === values.length;
    body.querySelector('[data-tree-zoom]').disabled = step === 0;
    if (!tree || !step) { result.innerHTML = '<p>Chưa Insert key. Chọn “Insert tiếp” để bắt đầu.</p>'; return; }
    const nodes = []; const edges = []; const leaves = []; let slot = 0;
    const layout = (node, depth) => {
      const item = { node, depth, x: 0 }; nodes.push(item);
      if (node.leaf) { item.x = 70 + slot++ * 150; leaves.push(item); }
      else { const children = node.children.map((child) => layout(child, depth + 1)); item.x = (children[0].x + children.at(-1).x) / 2; children.forEach((child) => edges.push([item, child])); }
      return item;
    };
    layout(tree, 0);
    const width = Math.max(500, slot * 150); const height = (Math.max(...nodes.map((n) => n.depth)) + 1) * 100 + 30;
    let svg = `<svg data-diagram-theme="auto" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${leafOrder ? 'B+-tree' : 'B-tree'} sau ${step} lần Insert" style="--tree-min-width:${Math.min(width, 600)}px;font:15px var(--font-mono);color:var(--ink)"><defs><marker id="${marker}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M1 1l5 3-5 3" stroke="var(--ink-secondary)" fill="none"/></marker></defs>`;
    for (const [a, b] of edges) svg += `<path d="M${a.x} ${a.depth * 100 + 65}L${b.x} ${b.depth * 100 + 25}" stroke="var(--ink-secondary)" fill="none"/>`;
    if (leafOrder) for (let i = 0; i < leaves.length - 1; i++) svg += `<path d="M${leaves[i].x + 57} ${leaves[i].depth * 100 + 45}H${leaves[i + 1].x - 60}" stroke="var(--accent)" marker-end="url(#${marker})"/>`;
    for (const item of nodes) {
      const nodeWidth = Math.max(70, item.node.keys.length * 32 + 18);
      svg += `<rect x="${item.x - nodeWidth / 2}" y="${item.depth * 100 + 25}" width="${nodeWidth}" height="40" rx="7" fill="var(--surface)" stroke="var(--accent)"/><text x="${item.x}" y="${item.depth * 100 + 51}" text-anchor="middle" fill="currentColor">${escapeHtml(item.node.keys.join(' | '))}</text>`;
    }
    svg += '</svg>';
    result.innerHTML = `<p><strong>Bước ${step}/${values.length}: Insert ${values[step - 1]}.</strong> p=${order}${leafOrder ? `, p_leaf=${leafOrder}; separator = max(cây con trái)` : '; median được chuyển lên khi split'}.</p><div class="lesson-tree">${svg}</div><p>Chuỗi đã thêm: ${escapeHtml(values.slice(0, step).join(', '))}. ${leafOrder ? 'Data keys ở leaf; mũi tên ngang là liên kết leaf.' : 'Data pointers được lược bỏ; keys ở cả internal và leaf.'}</p>`;
  }
  body.querySelector('[data-tree-prev]').addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
  body.querySelector('[data-tree-next]').addEventListener('click', () => { step = Math.min(values.length, step + 1); render(); });
  body.querySelector('[data-tree-last]').addEventListener('click', () => { step = values.length; render(); });
  body.querySelector('[data-tree-reset]').addEventListener('click', () => { step = 0; render(); });
  body.querySelector('[data-tree-zoom]').addEventListener('click', async () => { const svg = body.querySelector('svg'); if (svg) (await import('./lightbox.js')).openLightbox(svg, root.querySelector('h3').textContent); });
  render();
}

function lsmMergeWidget(root) {
  const left = [12, 25, 40]; const right = [5, 10, 20, 30, 50];
  mount(root, '<label class="lesson-widget-field"><span>Số phần tử đã merge (0–8)</span><input type="range" min="0" max="8" value="0" step="1"></label>', (host, result) => {
    const step = Number(host.querySelector('input').value); let i = 0; let j = 0; const output = [];
    while (output.length < step) { if (j >= right.length || (i < left.length && left[i] <= right[j])) output.push(left[i++]); else output.push(right[j++]); }
    result.innerHTML = table(['C₀ chưa đọc', 'C₁ chưa đọc', 'C₁ mới'], [[left.slice(i).join(', ') || '∅', right.slice(j).join(', ') || '∅', output.join(', ') || '∅']]) + '<p>Đây là merge hai dãy tăng dần trong ví dụ; chưa mô phỏng version/tombstone hoặc compaction engine thực tế.</p>';
  });
}

function bloomExampleWidget(root) {
  const construction = root.dataset.mode === 'construction';
  mount(root, construction ? '<label class="lesson-widget-field"><span>Số phần tử đã Insert (0–3)</span><input name="step" type="range" min="0" max="3" step="1" value="0"></label>' : numericField('Search Key K (số nguyên không âm)', 'query', 5, 0), (host, result) => {
    const query = construction ? 5 : inputNumber(host, 'query'); const step = construction ? inputNumber(host, 'step') : 3;
    if (invalidNumbers(host) || !Number.isSafeInteger(query) || query < 0) { result.innerHTML = '<p>Nhập một số nguyên không âm trong phạm vi số nguyên an toàn.</p>'; return; }
    const state = bloomExample(step, query);
    result.innerHTML = `<p>S đã Insert = {${state.inserted.join(', ')}}. h₁(K)=K mod 10; h₂(K)=2K mod 10.</p><div class="lesson-bit-array" role="group" aria-label="Bitmap 10 bit">${state.bits.map((bit, i) => `<div${!construction && state.hashes.includes(i) ? ' class="is-selected"' : ''}><span>${i}</span><strong>${bit}</strong></div>`).join('')}</div>${construction ? '<p>Chỉ đặt bit từ 0 thành 1; các phần tử có thể dùng chung vị trí.</p>' : `<p>K=${query} → [${state.hashes.join(', ')}] → bit [${state.hashes.map((p) => state.bits[p]).join(', ')}].</p><p><strong>${state.possible ? 'Possibly Present' : 'Definitely Absent'} — ${state.classification}.</strong> Đối chiếu tập S: ${state.actual ? 'có' : 'không có'} K.</p>`}`;
  });
}

function bloomProbabilityWidget(root) {
  mount(root, numericField('Số phần tử n', 'elements', 100, 0) + numericField('Bitmap size N (bits)', 'bits', 1000, 1) + numericField('Số hash functions d', 'hashes', 5, 1), (host, result) => {
    const state = bloomProbability(inputNumber(host, 'elements'), inputNumber(host, 'bits'), inputNumber(host, 'hashes'));
    const percent = (value) => (value * 100).toLocaleString('vi-VN', { maximumFractionDigits: 6 }) + '%';
    result.innerHTML = !state || invalidNumbers(host) ? '<p>Nhập n nguyên không âm, N / d nguyên dương và d ≤ N cho mô hình slide.</p>' : table(['Mô hình', 'False Positive Probability'], [['Slide: [1 − (1 − d/N)ⁿ]ᵈ', percent(state.slide)], ['Hash độc lập: [1 − (1 − 1/N)ᵈⁿ]ᵈ', percent(state.independent)], ['Xấp xỉ: (1 − exp(−dn/N))ᵈ', percent(state.exponential)]]) + `<p>Tỷ lệ bit 0 theo slide: ${percent(state.zeroSlide)}. Các công thức có giả định khác nhau; ví dụ hai hàm băm slide 93 không độc lập.</p>`;
  });
}

function bitmapSizeWidget(root) {
  mount(root, numericField('Số record n', 'records', 1000000, 1) + select('Distinct values d', 'distinct', [[2, '2'], [100, '100'], [1000000, '1.000.000']]), (host, result) => {
    const n = inputNumber(host, 'records'); const d = Number(host.querySelector('select').value); const bits = n * d;
    result.innerHTML = invalidNumbers(host) || !Number.isSafeInteger(bits) ? '<p>Nhập số record nguyên dương trong phạm vi tính toán an toàn.</p>' : table(['Số bitmap', 'Tổng số bit (n × d)', 'Bytes chưa làm tròn'], [[numberText(d), numberText(bits), numberText(bits / 8)]]) + '<p>Bitmap không nén, không tính metadata; dung lượng cấp phát thực tế còn phụ thuộc cách đóng gói bit và nén.</p>';
  });
}

function bitmapQueryWidget(root) {
  mount(root, select('Gender', 'gender', [['F', 'F'], ['M', 'M'], ['any', 'Tất cả']]) + '<fieldset><legend>Marital Status — OR giữa các giá trị đã chọn</legend><label><input name="status" type="checkbox" value="single" checked> single</label> <label><input name="status" type="checkbox" value="divorced" checked> divorced</label></fieldset>', (host, result) => {
    const gender = host.querySelector('select').value; const statuses = [...host.querySelectorAll('input:checked')].map((input) => input.value); const state = bitmapQuery(gender, statuses);
    const predicate = [gender !== 'any' ? `cust_gender = '${gender}'` : '', statuses.length ? `cust_marital_status IN (${statuses.map((s) => `'${s}'`).join(', ')})` : ''].filter(Boolean).join(' AND ');
    result.innerHTML = `<pre><code>${escapeHtml('SELECT COUNT(*) FROM customers' + (predicate ? '\nWHERE ' + predicate : '') + ';')}</code></pre>${table(['Gender bitmap', 'Status OR bitmap', 'AND result', 'COUNT(*)'], [[state.genderBits.join(''), state.statusBits.join(''), state.result.join(''), state.count]])}${table(['ID', 'Name', 'Gender', 'Status', 'Match'], bitmapCustomers.map((r, i) => [r[0], r[1], r[3], r[2] ?? '—', state.result[i] ? 'Có' : 'Không']))}<p>Không chọn Status nghĩa là bỏ điều kiện Status. Ô — là giá trị trống trong nguồn; không được tự coi là single/divorced.</p>`;
    const rows = result.querySelectorAll('table')[1].querySelectorAll('tbody tr'); rows.forEach((row, i) => { row.dataset.match = String(state.result[i] === 1); });
  });
}

function dlLossExplorerWidget(root) {
  const fmt = (v) => Number(v).toFixed(4);
  mount(
    root,
    select('Bài toán', 'mode', [
      ['regression', 'Regression (MSE / MAE / Huber)'],
      ['binary', 'Binary Classification (BCE / Focal)'],
      ['multiclass', 'Multiclass Softmax + CE (3 lớp)'],
    ]) +
      '<div data-mode-fields></div>',
    (host, result) => {
      const mode = host.querySelector('[name="mode"]').value;
      const fieldsHost = host.querySelector('[data-mode-fields]');
      if (fieldsHost.dataset.activeMode !== mode) {
        fieldsHost.dataset.activeMode = mode;
        if (mode === 'regression') {
          fieldsHost.innerHTML =
            '<label class="lesson-widget-field"><span>Giá trị thật y</span><input name="y" type="number" step="0.5" value="3"></label>' +
            '<label class="lesson-widget-field"><span>Dự đoán ŷ</span><input name="yhat" type="number" step="0.5" value="2.5"></label>' +
            '<label class="lesson-widget-field"><span>Ngưỡng Huber δ</span><input name="delta" type="number" min="0.1" step="0.5" value="1"></label>';
        } else if (mode === 'binary') {
          fieldsHost.innerHTML =
            select('Nhãn thật y', 'ybin', [
              ['1', 'y = 1 (Positive)'],
              ['0', 'y = 0 (Negative)'],
            ]) +
            '<label class="lesson-widget-field"><span>Logit z (−6 đến 6)</span><input name="logit" type="range" min="-6" max="6" step="0.2" value="1.4"></label>' +
            '<label class="lesson-widget-field"><span>Focal γ</span><input name="gamma" type="number" min="0" max="5" step="0.5" value="2"></label>';
        } else {
          fieldsHost.innerHTML =
            select('Lớp thật y', 'target', [
              ['0', 'Class 0'],
              ['1', 'Class 1'],
              ['2', 'Class 2'],
            ]) +
            '<label class="lesson-widget-field"><span>Logit z₀</span><input name="z0" type="number" step="0.5" value="2.0"></label>' +
            '<label class="lesson-widget-field"><span>Logit z₁</span><input name="z1" type="number" step="0.5" value="1.0"></label>' +
            '<label class="lesson-widget-field"><span>Logit z₂</span><input name="z2" type="number" step="0.5" value="0.1"></label>';
        }
      }

      if (mode === 'regression') {
        const state = regressionLosses(
          host.querySelector('[name="y"]').value,
          host.querySelector('[name="yhat"]').value,
          host.querySelector('[name="delta"]').value,
        );
        if (!state) {
          result.innerHTML = '<p>Nhập giá trị hợp lệ (δ &gt; 0).</p>';
          return;
        }
        result.innerHTML =
          `<p><strong>Residual e = y − ŷ = ${fmt(state.residual)}</strong> (sai số dự đoán ŷ − y = ${fmt(state.error)}).</p>` +
          table(
            ['Hàm Loss', 'Giá trị Loss', 'Đạo hàm ∂L/∂ŷ', 'Đặc trưng phạt lỗi'],
            [
              ['MSE: (y − ŷ)²', fmt(state.mse), fmt(state.gradMse), 'Phạt bậc 2 — nhạy với outlier'],
              ['MAE: |y − ŷ|', fmt(state.mae), fmt(state.gradMae), 'Phạt tuyến tính — gradient hằng số'],
              ['Huber (δ)', fmt(state.huber), fmt(state.gradHuber), 'Mượt gần 0, tuyến tính khi |e| > δ'],
            ],
          );
      } else if (mode === 'binary') {
        const ybin = Number(host.querySelector('[name="ybin"]').value);
        const z = Number(host.querySelector('[name="logit"]').value);
        const gamma = Number(host.querySelector('[name="gamma"]').value);
        const state = binaryClassificationLosses(ybin, z, gamma);
        if (!state) {
          result.innerHTML = '<p>Nhập tham số hợp lệ (γ ≥ 0).</p>';
          return;
        }
        result.innerHTML =
          `<p><strong>z = ${z.toFixed(1)} → p̂ = σ(z) = ${fmt(state.prob)}</strong> (xác suất lớp đúng pₜ = ${fmt(state.pt)}).</p>` +
          table(
            ['Chỉ số', 'Giá trị', 'Nhận xét'],
            [
              ['BCE Loss', fmt(state.bce), state.pt < 0.2 ? 'Sai mà tự tin → phạt rất mạnh' : 'Phạt theo −log(pₜ)'],
              [`Focal Loss (γ=${gamma})`, fmt(state.focal), 'Giảm trọng số cho mẫu dễ (pₜ lớn)'],
              ['∂BCE / ∂z = p̂ − y', fmt(state.gradLogitBce), 'Không bị nhân thêm σ′(z) nên tránh bão hòa'],
            ],
          );
      } else {
        const target = Number(host.querySelector('[name="target"]').value);
        const logits = ['z0', 'z1', 'z2'].map((n) => Number(host.querySelector(`[name="${n}"]`).value));
        const state = softmaxCrossEntropy(logits, target);
        if (!state) {
          result.innerHTML = '<p>Nhập các giá trị logit hữu hạn.</p>';
          return;
        }
        result.innerHTML =
          `<p><strong>Categorical Cross-Entropy L = −log(p̂_${target}) = ${fmt(state.loss)}</strong>.</p>` +
          table(
            ['Lớp k', 'Logit z_k', 'Softmax p̂_k', 'Nhãn y_k', 'Gradient ∂L/∂z_k = p̂_k − y_k'],
            logits.map((z, k) => [
              `Class ${k}`,
              z.toFixed(2),
              fmt(state.probs[k]),
              k === target ? '1' : '0',
              fmt(state.gradients[k]),
            ]),
          );
      }
    },
  );
}

function dlMetricsMatrixWidget(root) {
  const pct = (v) => `${(v * 100).toFixed(2)}%`;
  const controls =
    '<div class="lesson-widget-choices">' +
    '<button type="button" data-preset="slide">Mẫu slide (4, 1, 1, 4)</button>' +
    '<button type="button" data-preset="imbalanced">Mất cân bằng 1:99 (0, 0, 10, 990)</button>' +
    '</div>' +
    numericField('TP (True Positive)', 'tp', 4, 0) +
    numericField('FP (False Positive)', 'fp', 1, 0) +
    numericField('FN (False Negative)', 'fn', 1, 0) +
    numericField('TN (True Negative)', 'tn', 4, 0);

  const body = mount(root, controls, (host, result) => {
    const state = confusionMetrics({
      tp: inputNumber(host, 'tp'),
      fp: inputNumber(host, 'fp'),
      fn: inputNumber(host, 'fn'),
      tn: inputNumber(host, 'tn'),
    });
    if (!state || invalidNumbers(host)) {
      result.innerHTML = '<p>Nhập TP, FP, FN, TN là số nguyên không âm và có ít nhất 1 mẫu.</p>';
      return;
    }
    const warning =
      state.accuracy >= 0.9 && state.f1 < 0.2
        ? '<p><strong>Cảnh báo mất cân bằng:</strong> Accuracy rất cao nhưng F1/Recall thấp — không dùng Accuracy đơn lẻ cho dữ liệu lệch lớp.</p>'
        : '';
    result.innerHTML =
      table(
        ['Chỉ số', 'Công thức', 'Giá trị'],
        [
          ['Accuracy', '(TP + TN) / N', pct(state.accuracy)],
          ['Precision', 'TP / (TP + FP)', pct(state.precision)],
          ['Recall (Sensitivity)', 'TP / (TP + FN)', pct(state.recall)],
          ['Specificity (TNR)', 'TN / (TN + FP)', pct(state.specificity)],
          ['Balanced Accuracy', '(Recall + Specificity) / 2', pct(state.balancedAccuracy)],
          ['F1-Score', '2·P·R / (P + R)', pct(state.f1)],
        ],
      ) +
      `<p>Tổng mẫu N = ${state.total} · Tỷ lệ lớp dương (prevalence) = ${pct(state.prevalence)}.</p>${warning}`;
  });

  body.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vals = btn.dataset.preset === 'imbalanced' ? [0, 0, 10, 990] : [4, 1, 1, 4];
      ['tp', 'fp', 'fn', 'tn'].forEach((name, idx) => {
        body.querySelector(`[name="${name}"]`).value = String(vals[idx]);
      });
      body.dispatchEvent(new Event('change'));
    });
  });
}

function dlActivationGradWidget(root) {
  const controls =
    select('Hàm kích hoạt', 'kind', [
      ['sigmoid', 'Sigmoid'],
      ['tanh', 'Tanh'],
      ['relu', 'ReLU'],
      ['leaky-relu', 'Leaky ReLU (α = 0.01)'],
      ['silu', 'SiLU / Swish'],
      ['gelu', 'GELU'],
    ]) +
    '<label class="lesson-widget-field"><span>Đầu vào z (−6 đến 6)</span><input name="z" type="range" min="-6" max="6" step="0.2" value="0"></label>' +
    '<label class="lesson-widget-field"><span>Số tầng sâu L (1 đến 10)</span><input name="depth" type="range" min="1" max="10" step="1" value="5"></label>';

  mount(root, controls, (host, result) => {
    const kind = host.querySelector('[name="kind"]').value;
    const z = Number(host.querySelector('[name="z"]').value);
    const depth = Number(host.querySelector('[name="depth"]').value);
    const state = activationStats(kind, z, depth);
    if (!state) return;

    const statusText = {
      dead: 'Dead neuron (đạo hàm = 0, trọng số ngừng cập nhật)',
      vanishing: 'Vanishing gradient (|f′(z)|ᴸ < 0.01 — gradient suy giảm rất nhanh)',
      amplifying: 'Gradient khuếch đại nhẹ (> 1)',
      healthy: 'Gradient truyền ổn định qua các tầng',
    }[state.status];

    result.innerHTML =
      table(
        ['Tham số', 'Giá trị'],
        [
          ['Hàm kích hoạt', state.label],
          ['Đầu vào z', state.z.toFixed(1)],
          ['Đầu ra f(z)', state.value.toFixed(5)],
          ['Đạo hàm cục bộ f′(z)', state.derivative.toFixed(5)],
          [`Tích chuỗi qua L = ${state.depth} tầng (|f′(z)|ᴸ)`, state.chainedGradient.toExponential(3)],
        ],
      ) + `<p><strong>Trạng thái:</strong> ${escapeHtml(statusText)}.</p>`;
  });
}

function dlConv2dCalcWidget(root) {
  const numFmt = (n) => Number(n).toLocaleString('en-US');
  const controls =
    select('Chế độ Conv2d', 'mode', [
      ['standard', 'Standard Conv2d (groups = 1)'],
      ['separable', 'Depthwise Separable Conv (MobileNet)'],
      ['dilated', 'Dilated / Atrous Conv (d = 2)'],
    ]) +
    numericField('Kích thước ảnh H = W', 'hw', 32, 4) +
    numericField('Kernel K', 'kernel', 3, 1) +
    numericField('Stride S', 'stride', 1, 1) +
    numericField('Padding P', 'padding', 1, 0) +
    numericField('Dilation D', 'dilation', 1, 1) +
    numericField('C_in', 'cin', 64, 1) +
    numericField('C_out', 'cout', 128, 1);

  const body = mount(root, controls, (host, result) => {
    const mode = host.querySelector('[name="mode"]').value;
    const hw = inputNumber(host, 'hw');
    const state = conv2dStats({
      height: hw,
      width: hw,
      kernel: inputNumber(host, 'kernel'),
      stride: inputNumber(host, 'stride'),
      padding: inputNumber(host, 'padding'),
      dilation: inputNumber(host, 'dilation'),
      inChannels: inputNumber(host, 'cin'),
      outChannels: inputNumber(host, 'cout'),
      separable: mode === 'separable',
    });
    if (!state || invalidNumbers(host)) {
      result.innerHTML = '<p>Nhập số nguyên hợp lệ sao cho kích thước đầu ra ≥ 1.</p>';
      return;
    }
    const savingPct = ((1 - state.paramRatio) * 100).toFixed(1);
    result.innerHTML = table(
      ['Chỉ số', 'Giá trị'],
      [
        ['Effective Kernel K_eff', `${state.kEff} × ${state.kEff}`],
        ['Output Shape (C_out, H_out, W_out)', `(${inputNumber(host, 'cout')}, ${state.outH}, ${state.outW})`],
        ['Số tham số thực tế (gồm bias)', `${numFmt(state.actualParams)} (tiết kiệm ${savingPct}% so với Standard ${numFmt(state.standardParams)})`],
        ['MACs thực tế', `${numFmt(state.actualMacs)} (so với Standard ${numFmt(state.standardMacs)})`],
        ['Receptive Field sau 2 tầng giống nhau', `${state.rfTwoLayers} × ${state.rfTwoLayers}`],
      ],
    );
  });

  body.querySelector('[name="mode"]').addEventListener('change', (e) => {
    const mode = e.target.value;
    if (mode === 'dilated') {
      body.querySelector('[name="dilation"]').value = '2';
      body.querySelector('[name="padding"]').value = '2';
    } else {
      body.querySelector('[name="dilation"]').value = '1';
      body.querySelector('[name="padding"]').value = '1';
    }
    body.dispatchEvent(new Event('input'));
  });
}

function dlAttentionCalcWidget(root) {
  const numFmt = (n) => Number(n).toLocaleString('en-US');
  const controls =
    numericField('Độ dài chuỗi N (tokens)', 'seqLen', 512, 1) +
    numericField('Chiều mô hình d_model', 'dModel', 768, 8) +
    numericField('Số heads h', 'numHeads', 12, 1) +
    numericField('Conv1d Kernel k (đối chiếu)', 'kernelSize', 3, 1);

  mount(root, controls, (host, result) => {
    const state = attentionStats({
      seqLen: inputNumber(host, 'seqLen'),
      dModel: inputNumber(host, 'dModel'),
      numHeads: inputNumber(host, 'numHeads'),
      kernelSize: inputNumber(host, 'kernelSize'),
    });
    if (!state || invalidNumbers(host)) {
      result.innerHTML = '<p>Nhập các số nguyên dương và bảo đảm d_model chia hết cho số heads h.</p>';
      return;
    }
    const ratio = (state.attnOps / state.projOps).toFixed(2);
    result.innerHTML =
      table(
        ['Đại lượng', 'Kết quả'],
        [
          ['d_k = d_model / h và hệ số chia √d_k', `d_k = ${state.dHead} · √d_k = ${state.scaleFactor.toFixed(2)}`],
          ['Kích thước ma trận Attention (h × N × N)', `${numFmt(state.attnMatrixElems)} phần tử`],
          ['Chi phí QKV+O Projections (4·N·d²)', numFmt(state.projOps)],
          ['Chi phí Attention QKᵀ & Attn·V (2·N²·d)', `${numFmt(state.attnOps)} (tỷ lệ Attn/Proj = ${ratio}×)`],
          ['Tham số 1 tầng MHA / FFN (4d)', `MHA: ${numFmt(state.mhaParams)} · FFN: ${numFmt(state.ffnParams)}`],
        ],
      ) +
      `<p>Khi N ≫ d_model, thành phần bậc hai <code>2·N²·d</code> vượt trội so với Conv1d <code>k·N·d² = ${numFmt(state.convOps)}</code>.</p>`;
  });
}

function dlIouNmsWidget(root) {
  const controls =
    '<div class="lesson-widget-choices">' +
    '<button type="button" data-iou-preset="high">Trùng cao (giữ 1, xóa box trùng)</button>' +
    '<button type="button" data-iou-preset="low">Hai vật tách biệt (giữ cả hai)</button>' +
    '</div>' +
    '<label class="lesson-widget-field"><span>Box A [x1, y1, x2, y2]</span><input name="boxA" type="text" value="10, 10, 110, 110"></label>' +
    '<label class="lesson-widget-field"><span>Box B [x1, y1, x2, y2]</span><input name="boxB" type="text" value="30, 30, 130, 130"></label>' +
    '<label class="lesson-widget-field"><span>Ngưỡng NMS IoU (0–1)</span><input name="thr" type="number" min="0" max="1" step="0.05" value="0.5"></label>';

  const parseBox = (raw) => raw.split(',').map((s) => Number(s.trim()));

  const body = mount(root, controls, (host, result) => {
    const state = boxIouAndDice(
      parseBox(host.querySelector('[name="boxA"]').value),
      parseBox(host.querySelector('[name="boxB"]').value),
      host.querySelector('[name="thr"]').value,
    );
    if (!state) {
      result.innerHTML = '<p>Nhập đúng 4 tọa độ <code>x1, y1, x2, y2</code> với x2 &gt; x1, y2 &gt; y1 và ngưỡng ∈ [0, 1].</p>';
      return;
    }
    const decision = state.nmsSuppressed
      ? 'LOẠI Box điểm thấp hơn (IoU ≥ ngưỡng NMS)'
      : 'GIỮ cả hai box (IoU < ngưỡng NMS)';
    result.innerHTML = table(
      ['Chỉ số', 'Giá trị'],
      [
        ['Area(A) / Area(B)', `${state.areaA.toFixed(0)} / ${state.areaB.toFixed(0)}`],
        ['Intersection / Union', `${state.interArea.toFixed(0)} / ${state.unionArea.toFixed(0)}`],
        ['IoU (Jaccard)', `${(state.iou * 100).toFixed(2)}% (${state.iou.toFixed(4)})`],
        ['Dice / F1 = 2·Inter / (|A|+|B|)', `${(state.dice * 100).toFixed(2)}% (${state.dice.toFixed(4)})`],
        ['GIoU (Generalized IoU)', state.giou.toFixed(4)],
        ['Quyết định NMS', decision],
      ],
    );
  });

  body.querySelectorAll('[data-iou-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const high = btn.dataset.iouPreset === 'high';
      body.querySelector('[name="boxA"]').value = '10, 10, 110, 110';
      body.querySelector('[name="boxB"]').value = high ? '25, 25, 125, 125' : '90, 90, 190, 190';
      body.dispatchEvent(new Event('input'));
    });
  });
}

function dlKvCacheWidget(root) {
  const controls =
    select('Cấu hình mẫu', 'preset', [
      ['gqa', 'LLaMA-style GQA (32L, 32Q, 8KV, d=128)'],
      ['mha', 'Standard MHA (32L, 32Q, 32KV, d=128)'],
      ['mqa', 'MQA (32L, 32Q, 1KV, d=128)'],
    ]) +
    numericField('Số tầng L', 'layers', 32, 1) +
    numericField('Số Q heads', 'hq', 32, 1) +
    numericField('Số KV heads', 'hkv', 8, 1) +
    numericField('head_dim', 'dh', 128, 8) +
    numericField('Độ dài ngữ cảnh S (tokens)', 'seqLen', 8192, 1) +
    numericField('Batch size B', 'batch', 1, 1) +
    select('Precision', 'bpe', [
      ['2', 'FP16 / BF16 (2 bytes)'],
      ['1', 'INT8 / FP8 (1 byte)'],
    ]);

  const body = mount(root, controls, (host, result) => {
    const state = kvCacheStats({
      layers: inputNumber(host, 'layers'),
      numQHeads: inputNumber(host, 'hq'),
      numKvHeads: inputNumber(host, 'hkv'),
      headDim: inputNumber(host, 'dh'),
      seqLen: inputNumber(host, 'seqLen'),
      batchSize: inputNumber(host, 'batch'),
      bytesPerElem: Number(host.querySelector('[name="bpe"]').value),
    });
    if (!state || invalidNumbers(host)) {
      result.innerHTML = '<p>Nhập số nguyên dương và bảo đảm số Q heads chia hết cho số KV heads.</p>';
      return;
    }
    result.innerHTML = table(
      ['Thông số KV-Cache', 'Giá trị'],
      [
        ['Kiến trúc Attention', state.attentionKind],
        ['Dung lượng KV-Cache (2 · L · H_kv · d_h · S · B · bytes)', `${state.totalMB.toFixed(1)} MB (${state.totalGB.toFixed(3)} GB)`],
        ['So với MHA chuẩn cùng cấu hình', `${state.mhaBaselineGB.toFixed(3)} GB — Tiết kiệm ${(state.savingRatio * 100).toFixed(1)}%`],
      ],
    );
  });

  body.querySelector('[name="preset"]').addEventListener('change', (e) => {
    const p = e.target.value;
    body.querySelector('[name="hkv"]').value = p === 'mha' ? '32' : p === 'mqa' ? '1' : '8';
    body.dispatchEvent(new Event('input'));
  });
}

export function initLessonWidgets(articleEl) {
  const constructors = { closure: closureWidget, mapping: mappingWidget, specialization: specializationWidget, scd: scdWidget, 'normal-form': normalFormWidget, join: joinWidget, partition: partitionWidget, retry: retryWidget, olap: olapWidget, sales: salesWidget, etl: etlWidget, anomaly: anomalyWidget, 'linear-scaling': linearScalingWidget, transaction: transactionWidget, 'execution-timing': executionTimingWidget, 'hdfs-storage': hdfsStorageWidget, mapreduce: mapReduceWidget, 'mapreduce-sizing': mapReduceSizingWidget, 'processing-semantics': processingSemanticsWidget, 'streaming-count': streamingCountWidget, dynamodb: dynamodbWidget, 'processing-engine': processingEngineWidget };
  Object.assign(constructors, { 'blocking-factor': blockingFactorWidget, 'single-index': singleIndexWidget, 'multilevel-index': multilevelIndexWidget, 'composite-index': compositeIndexWidget, 'index-tree': indexTreeWidget, 'bplus-order': bplusOrderWidget, 'lsm-merge': lsmMergeWidget, 'bloom-example': bloomExampleWidget, 'bloom-probability': bloomProbabilityWidget, 'bitmap-size': bitmapSizeWidget, 'bitmap-query': bitmapQueryWidget });
  Object.assign(constructors, { 'dl-loss-explorer': dlLossExplorerWidget, 'dl-metrics-matrix': dlMetricsMatrixWidget, 'dl-activation-grad': dlActivationGradWidget, 'dl-conv2d-calc': dlConv2dCalcWidget, 'dl-attention-calc': dlAttentionCalcWidget, 'dl-iou-nms': dlIouNmsWidget, 'dl-kv-cache': dlKvCacheWidget });
  for (const root of articleEl.querySelectorAll('[data-lesson-widget]')) {
    if (root.dataset.widgetReady || !constructors[root.dataset.lessonWidget]) continue;
    constructors[root.dataset.lessonWidget](root);
    root.dataset.widgetReady = 'true';
  }
}
