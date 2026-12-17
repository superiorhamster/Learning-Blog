// Authored methods use trusted HTML for mathematical subscripts/superscripts.
// Source exercises are tracked separately in coverage.mjs, never displayed as answers.
const p = (label, text) => `<p data-guide-field="${label}"><b>${label}</b> ${text}</p>`;
export function guide(id, title, lesson, slides, data) {
  for (const field of ['recognize', 'given', 'steps', 'branches', 'check']) {
    if (!data[field]?.length) throw new Error(`Thiếu ${field} ở ${id}`);
  }
  const html = p('Nhận diện', data.recognize) + p('Dữ kiện và nguyên tắc', data.given)
    + (data.formulas || []).map(f => `<p class="notable-formula">${f}</p>`).join('')
    + `<div data-guide-field="Cách làm"><b>Cách làm</b><ol>${data.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>`
    + p('Các trường hợp', data.branches) + p('Kiểm tra và lỗi thường gặp', data.check);
  return { id, title, lesson, slides, html, method: data };
}
export const topic = (title, ...cards) => ({ title, columns: [cards] });
