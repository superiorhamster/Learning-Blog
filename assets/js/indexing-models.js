// Pure teaching models for the examples in Chapter 3.5. No DOM or dependencies.
const integer = (n, min = 1) => Number.isSafeInteger(n) && n >= min;

export function blockingLayout(block, record, count) {
  if (!integer(block) || !integer(record) || !integer(count, 0) || !Number.isSafeInteger(count * record)) return null;
  const bfr = Math.floor(block / record);
  return { bfr, unspanned: bfr ? Math.ceil(count / bfr) : null, spanned: Math.ceil(count * record / block), unused: bfr ? block - bfr * record : null };
}

export function singleLevelCost({ kind, block, record, count, value, pointer, distinct }) {
  if (!['primary', 'clustering', 'secondary'].includes(kind) || ![block, record, count, value, pointer].every((n) => integer(n))) return null;
  if (kind === 'clustering' && (!integer(distinct) || distinct > count)) return null;
  const bfr = Math.floor((block - (kind === 'clustering' ? pointer : 0)) / record);
  const entrySize = value + pointer;
  const indexBfr = Math.floor(block / entrySize);
  if (bfr < 1 || indexBfr < 1) return null;
  const dataBlocks = Math.ceil(count / bfr);
  const entries = kind === 'primary' ? dataBlocks : kind === 'clustering' ? distinct : count;
  const indexBlocks = Math.ceil(entries / indexBfr);
  const search = Math.ceil(Math.log2(indexBlocks));
  return { bfr, dataBlocks, entrySize, indexBfr, entries, indexBlocks, firstCost: search + 1, groupCost: kind === 'clustering' ? search + Math.ceil((count / distinct) / bfr) : null };
}

export function multilevelCost(first, fanout) {
  if (!integer(first) || !integer(fanout) || (fanout === 1 && first > 1)) return null;
  const levels = [first];
  while (levels.at(-1) > 1) levels.push(Math.ceil(levels.at(-1) / fanout));
  return { levels, total: levels.reduce((a, b) => a + b, 0), cost: levels.length + 1 };
}

export function bloomExample(step = 3, query = 5) {
  const inserted = [9, 15, 8].slice(0, Math.max(0, Math.min(3, Math.trunc(step))));
  const bits = Array(10).fill(0);
  const positions = (key) => [((key % 10) + 10) % 10, (((2 * (key % 10)) % 10) + 10) % 10];
  for (const key of inserted) for (const position of positions(key)) bits[position] = 1;
  const hashes = positions(query);
  const possible = hashes.every((position) => bits[position] === 1);
  return { inserted, bits, hashes, possible, actual: inserted.includes(query), classification: possible ? inserted.includes(query) ? 'True Positive' : 'False Positive' : 'True Negative' };
}

export function bloomProbability(elements, bits, hashes) {
  if (!integer(elements, 0) || !integer(bits) || !integer(hashes) || hashes > bits) return null;
  const zeroSlide = (1 - hashes / bits) ** elements;
  const zeroIndependent = (1 - 1 / bits) ** (hashes * elements);
  return { zeroSlide, slide: (1 - zeroSlide) ** hashes, independent: (1 - zeroIndependent) ** hashes, exponential: (1 - Math.exp(-hashes * elements / bits)) ** hashes };
}

export const bitmapCustomers = Object.freeze([
  [1, 'Kessel', null, 'M'], [2, 'Koch', null, 'F'], [3, 'Emmerson', null, 'M'],
  [4, 'Hardy', null, 'M'], [5, 'Gowen', null, 'M'], [6, 'Charles', 'single', 'F'], [7, 'Ingram', 'single', 'F'],
].map(Object.freeze));

export function bitmapQuery(gender, statuses) {
  const genderBits = bitmapCustomers.map((row) => Number(gender === 'any' || row[3] === gender));
  const statusBits = bitmapCustomers.map((row) => Number(statuses.length === 0 || statuses.includes(row[2])));
  const result = genderBits.map((value, i) => value & statusBits[i]);
  return { genderBits, statusBits, result, count: result.reduce((a, b) => a + b, 0), rows: bitmapCustomers.filter((_, i) => result[i]) };
}

export function buildIndexTree(values, order = 3, leafOrder = null) {
  if (!integer(order, 3) || (leafOrder !== null && !integer(leafOrder, 2)) || !values.every(Number.isFinite)) return null;
  let root = { leaf: true, keys: [], children: [] };
  const max = (node) => node.leaf ? node.keys.at(-1) : max(node.children.at(-1));
  const refresh = (node) => { if (!node.leaf) node.keys = node.children.slice(0, -1).map(max); };
  function insert(node, value) {
    if (node.leaf) {
      node.keys.push(value);
      node.keys.sort((a, b) => a - b);
    } else {
      let index = node.keys.findIndex((key) => value <= key);
      if (index === -1) index = node.children.length - 1;
      const split = insert(node.children[index], value);
      if (split) {
        node.children.splice(index, 1, split.left, split.right);
        if (leafOrder === null) node.keys.splice(index, 0, split.separator);
      }
      if (leafOrder !== null) refresh(node);
    }
    if (leafOrder !== null) {
      if (node.leaf && node.keys.length > leafOrder) {
        const pivot = Math.ceil(node.keys.length / 2);
        const left = { leaf: true, keys: node.keys.slice(0, pivot), children: [] };
        const right = { leaf: true, keys: node.keys.slice(pivot), children: [] };
        return { left, right, separator: max(left) };
      }
      if (!node.leaf && node.children.length > order) {
        // The source example keeps the smaller half of an overflowing internal
        // node on the left (5 children -> 2 + 3), with max(left) as separator.
        const pivot = Math.floor(node.children.length / 2);
        const left = { leaf: false, keys: [], children: node.children.slice(0, pivot) };
        const right = { leaf: false, keys: [], children: node.children.slice(pivot) };
        refresh(left); refresh(right);
        return { left, right, separator: max(left) };
      }
    } else if (node.keys.length > order - 1) {
      const pivot = Math.floor(node.keys.length / 2);
      return {
        separator: node.keys[pivot],
        left: { leaf: node.leaf, keys: node.keys.slice(0, pivot), children: node.children.slice(0, pivot + 1) },
        right: { leaf: node.leaf, keys: node.keys.slice(pivot + 1), children: node.children.slice(pivot + 1) },
      };
    }
    return null;
  }
  for (const value of new Set(values)) {
    const split = insert(root, value);
    if (split) root = { leaf: false, keys: [split.separator], children: [split.left, split.right] };
  }
  return root;
}
