/**
 * Pure Deep Learning mathematical models for interactive lesson widgets.
 * Zero DOM dependencies so all calculations can be unit-tested in Node.
 */

export function regressionLosses(yTrue, yPred, delta = 1) {
  const y = Number(yTrue);
  const yHat = Number(yPred);
  const d = Number(delta);
  if (![y, yHat, d].every(Number.isFinite) || d <= 0) return null;

  const error = yHat - y; // signed prediction error (ŷ - y)
  const absError = Math.abs(error);
  const mse = error * error;
  const mae = absError;
  const huber = absError <= d ? 0.5 * error * error : d * (absError - 0.5 * d);

  const gradMse = 2 * error;
  const gradMae = error === 0 ? 0 : Math.sign(error);
  const gradHuber = absError <= d ? error : d * Math.sign(error);

  return {
    residual: y - yHat,
    error,
    mse,
    mae,
    huber,
    gradMse,
    gradMae,
    gradHuber,
  };
}

export function sigmoid(z) {
  const x = Number(z);
  if (!Number.isFinite(x)) return NaN;
  if (x >= 0) {
    const e = Math.exp(-x);
    return 1 / (1 + e);
  }
  const e = Math.exp(x);
  return e / (1 + e);
}

/**
 * Numerically stable Binary Cross-Entropy & Focal Loss from raw logit z.
 */
export function binaryClassificationLosses(yTrue, logit, gamma = 2) {
  const y = Number(yTrue);
  const z = Number(logit);
  const g = Number(gamma);
  if (![y, z, g].every(Number.isFinite) || (y !== 0 && y !== 1) || g < 0) return null;

  const prob = sigmoid(z);
  // Stable BCE: max(z, 0) - z*y + log(1 + exp(-|z|))
  const bce = Math.max(z, 0) - z * y + Math.log1p(Math.exp(-Math.abs(z)));
  const pt = y === 1 ? prob : 1 - prob;
  const focal = Math.pow(1 - pt, g) * bce;
  const gradLogitBce = prob - y;

  return { prob, pt, bce, focal, gradLogitBce };
}

/**
 * Numerically stable Softmax + Multi-class Cross-Entropy loss and logit gradients.
 */
export function softmaxCrossEntropy(logits, targetIndex) {
  if (!Array.isArray(logits) || logits.length === 0) return null;
  const nums = logits.map(Number);
  if (!nums.every(Number.isFinite)) return null;
  if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= nums.length) return null;

  const maxLogit = Math.max(...nums);
  const shifted = nums.map((z) => z - maxLogit);
  const exps = shifted.map((s) => Math.exp(s));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExp);
  const logSumExp = Math.log(sumExp);
  const loss = -(shifted[targetIndex] - logSumExp);
  const gradients = probs.map((p, idx) => p - (idx === targetIndex ? 1 : 0));

  return { probs, loss, gradients };
}

/**
 * Binary confusion matrix evaluation metrics (matches CO5085 06-Metrics slides).
 */
export function confusionMetrics({ tp, fp, fn, tn, beta = 1 }) {
  const counts = [tp, fp, fn, tn].map(Number);
  const b = Number(beta);
  if (!counts.every((v) => Number.isInteger(v) && v >= 0) || !Number.isFinite(b) || b <= 0) {
    return null;
  }
  const [TP, FP, FN, TN] = counts;
  const total = TP + FP + FN + TN;
  if (total === 0) return null;

  const accuracy = (TP + TN) / total;
  const precision = TP + FP > 0 ? TP / (TP + FP) : 0;
  const recall = TP + FN > 0 ? TP / (TP + FN) : 0;
  const specificity = TN + FP > 0 ? TN / (TN + FP) : 0;
  const balancedAccuracy = 0.5 * (recall + specificity);
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const b2 = b * b;
  const fBeta =
    precision + recall > 0 ? ((1 + b2) * precision * recall) / (b2 * precision + recall) : 0;
  const prevalence = (TP + FN) / total;

  return {
    total,
    accuracy,
    precision,
    recall,
    specificity,
    balancedAccuracy,
    f1,
    fBeta,
    prevalence,
  };
}

/**
 * Activation value f(z), derivative f'(z), and L-layer gradient scaling |f'(z)|^L.
 */
export function activationStats(kind, zInput, depthInput = 1) {
  const z = Number(zInput);
  const depth = Number(depthInput);
  if (!Number.isFinite(z) || !Number.isInteger(depth) || depth < 1 || depth > 50) return null;

  let value = 0;
  let derivative = 0;
  let label = '';

  if (kind === 'sigmoid') {
    label = 'Sigmoid';
    value = sigmoid(z);
    derivative = value * (1 - value);
  } else if (kind === 'tanh') {
    label = 'Tanh';
    value = Math.tanh(z);
    derivative = 1 - value * value;
  } else if (kind === 'relu') {
    label = 'ReLU';
    value = z > 0 ? z : 0;
    derivative = z > 0 ? 1 : 0;
  } else if (kind === 'leaky-relu') {
    label = 'Leaky ReLU (α=0.01)';
    value = z > 0 ? z : 0.01 * z;
    derivative = z > 0 ? 1 : 0.01;
  } else if (kind === 'silu') {
    label = 'SiLU / Swish';
    const s = sigmoid(z);
    value = z * s;
    derivative = s + z * s * (1 - s);
  } else if (kind === 'gelu') {
    label = 'GELU (xấp xỉ tanh)';
    const c = Math.sqrt(2 / Math.PI);
    const inner = c * (z + 0.044715 * z * z * z);
    const t = Math.tanh(inner);
    const sech2 = 1 - t * t;
    const innerPrime = c * (1 + 3 * 0.044715 * z * z);
    value = 0.5 * z * (1 + t);
    derivative = 0.5 * (1 + t) + 0.5 * z * sech2 * innerPrime;
  } else {
    return null;
  }

  const chainedGradient = Math.pow(Math.abs(derivative), depth);
  let status = 'healthy';
  if (derivative === 0) {
    status = 'dead';
  } else if (chainedGradient < 0.01) {
    status = 'vanishing';
  } else if (chainedGradient > 2) {
    status = 'amplifying';
  }

  return {
    kind,
    label,
    z,
    depth,
    value,
    derivative,
    chainedGradient,
    status,
  };
}

/**
 * Conv2d / Depthwise-Separable output shape, parameter count, MACs, and 2-layer receptive field.
 */
export function conv2dStats({
  height,
  width,
  kernel,
  stride = 1,
  padding = 0,
  dilation = 1,
  inChannels = 3,
  outChannels = 64,
  groups = 1,
  separable = false,
}) {
  const ints = [height, width, kernel, stride, dilation, inChannels, outChannels, groups].map(Number);
  const pad = Number(padding);
  if (
    !ints.every((v) => Number.isInteger(v) && v >= 1) ||
    !Number.isInteger(pad) ||
    pad < 0
  ) {
    return null;
  }
  const [H, W, K, S, D, Cin, Cout, G] = ints;
  if (Cin % G !== 0 || Cout % G !== 0) return null;

  const kEff = K + (K - 1) * (D - 1);
  const outH = Math.floor((H + 2 * pad - kEff) / S) + 1;
  const outW = Math.floor((W + 2 * pad - kEff) / S) + 1;
  if (outH <= 0 || outW <= 0) return null;

  const standardWeights = Cout * Cin * K * K;
  const standardParams = standardWeights + Cout;
  const standardMacs = outH * outW * standardWeights;

  let actualWeights;
  let actualParams;
  if (separable) {
    const dwWeights = Cin * K * K;
    const pwWeights = Cin * Cout;
    actualWeights = dwWeights + pwWeights;
    actualParams = dwWeights + Cin + pwWeights + Cout;
  } else {
    actualWeights = Cout * (Cin / G) * K * K;
    actualParams = actualWeights + Cout;
  }
  const actualMacs = outH * outW * actualWeights;
  const rfTwoLayers = 1 + (kEff - 1) + (kEff - 1) * S;

  return {
    kEff,
    outH,
    outW,
    standardParams,
    actualParams,
    standardMacs,
    actualMacs,
    paramRatio: actualParams / standardParams,
    macRatio: actualMacs / standardMacs,
    rfTwoLayers,
  };
}

/**
 * Multi-Head Self-Attention shapes, parameter count, and complexity vs 1D Convolution.
 */
export function attentionStats({ seqLen, dModel, numHeads, kernelSize = 3 }) {
  const [N, D, H, K] = [seqLen, dModel, numHeads, kernelSize].map(Number);
  if (![N, D, H, K].every((v) => Number.isInteger(v) && v >= 1) || D % H !== 0) return null;

  const dHead = D / H;
  const scaleFactor = Math.sqrt(dHead);
  const attnMatrixElems = H * N * N;
  const projOps = 4 * N * D * D; // Q, K, V, O linear projections
  const attnOps = 2 * N * N * D; // QK^T and Attn * V
  const totalAttnLayerOps = projOps + attnOps;
  const convOps = K * N * D * D;
  const mhaParams = 4 * D * (D + 1);
  const ffnParams = 2 * D * (4 * D) + 5 * D;

  return {
    dHead,
    scaleFactor,
    attnMatrixElems,
    projOps,
    attnOps,
    totalAttnLayerOps,
    convOps,
    mhaParams,
    ffnParams,
  };
}

/**
 * Axis-aligned 2D Bounding Box IoU, Dice, GIoU, and NMS suppression decision.
 */
export function boxIouAndDice(boxA, boxB, nmsThreshold = 0.5) {
  if (!Array.isArray(boxA) || !Array.isArray(boxB) || boxA.length !== 4 || boxB.length !== 4) {
    return null;
  }
  const a = boxA.map(Number);
  const b = boxB.map(Number);
  const thr = Number(nmsThreshold);
  if (![...a, ...b, thr].every(Number.isFinite) || thr < 0 || thr > 1) return null;

  const [ax1, ay1, ax2, ay2] = a;
  const [bx1, by1, bx2, by2] = b;
  if (ax2 <= ax1 || ay2 <= ay1 || bx2 <= bx1 || by2 <= by1) return null;

  const areaA = (ax2 - ax1) * (ay2 - ay1);
  const areaB = (bx2 - bx1) * (by2 - by1);
  const ix1 = Math.max(ax1, bx1);
  const iy1 = Math.max(ay1, by1);
  const ix2 = Math.min(ax2, bx2);
  const iy2 = Math.min(ay2, by2);
  const interArea = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1);
  const unionArea = areaA + areaB - interArea;
  const iou = unionArea > 0 ? interArea / unionArea : 0;
  const dice = areaA + areaB > 0 ? (2 * interArea) / (areaA + areaB) : 0;

  const cx1 = Math.min(ax1, bx1);
  const cy1 = Math.min(ay1, by1);
  const cx2 = Math.max(ax2, bx2);
  const cy2 = Math.max(ay2, by2);
  const enclosingArea = (cx2 - cx1) * (cy2 - cy1);
  const giou = enclosingArea > 0 ? iou - (enclosingArea - unionArea) / enclosingArea : iou;

  return {
    areaA,
    areaB,
    interArea,
    unionArea,
    iou,
    dice,
    giou,
    nmsSuppressed: iou >= thr,
  };
}

/**
 * LLM KV-Cache memory calculator (MHA vs GQA vs MQA) across batch, sequence length, and dtype.
 */
export function kvCacheStats({
  layers,
  numQHeads,
  numKvHeads,
  headDim,
  seqLen,
  batchSize = 1,
  bytesPerElem = 2,
}) {
  const ints = [layers, numQHeads, numKvHeads, headDim, seqLen, batchSize].map(Number);
  const bpe = Number(bytesPerElem);
  if (
    !ints.every((v) => Number.isInteger(v) && v >= 1) ||
    !Number.isFinite(bpe) ||
    bpe <= 0
  ) {
    return null;
  }
  const [L, Hq, Hkv, Dh, S, B] = ints;
  if (Hkv > Hq || Hq % Hkv !== 0) return null;

  const totalBytes = 2 * L * Hkv * Dh * S * B * bpe;
  const mhaBaselineBytes = 2 * L * Hq * Dh * S * B * bpe;
  const savingRatio = 1 - Hkv / Hq;
  const attentionKind = Hkv === Hq ? 'MHA' : Hkv === 1 ? 'MQA' : 'GQA';

  return {
    attentionKind,
    totalBytes,
    totalMB: totalBytes / (1024 * 1024),
    totalGB: totalBytes / (1024 * 1024 * 1024),
    mhaBaselineGB: mhaBaselineBytes / (1024 * 1024 * 1024),
    savingRatio,
  };
}
