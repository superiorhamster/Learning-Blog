import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activationStats,
  attentionStats,
  binaryClassificationLosses,
  boxIouAndDice,
  confusionMetrics,
  conv2dStats,
  kvCacheStats,
  regressionLosses,
  softmaxCrossEntropy,
} from '../assets/js/dl-models.js';

test('regressionLosses computes MSE, MAE, Huber transition, and gradients accurately', () => {
  const near = regressionLosses(3, 2.5, 1);
  assert.ok(Math.abs(near.mse - 0.25) < 1e-9);
  assert.ok(Math.abs(near.mae - 0.5) < 1e-9);
  assert.ok(Math.abs(near.huber - 0.125) < 1e-9);
  assert.equal(near.gradMse, -1);
  assert.equal(near.gradMae, -1);
  assert.equal(near.gradHuber, -0.5);

  const outlier = regressionLosses(0, 5, 1);
  assert.equal(outlier.mse, 25);
  assert.equal(outlier.mae, 5);
  assert.equal(outlier.huber, 4.5);
  assert.equal(outlier.gradHuber, 1);
  assert.equal(regressionLosses(0, 1, 0), null);
});

test('binaryClassificationLosses and softmaxCrossEntropy remain numerically stable for extreme logits', () => {
  const bceHigh = binaryClassificationLosses(1, 500, 2);
  assert.ok(Number.isFinite(bceHigh.bce) && bceHigh.bce < 1e-9);
  assert.ok(bceHigh.focal <= bceHigh.bce);

  const bceWrong = binaryClassificationLosses(1, -500, 2);
  assert.ok(Number.isFinite(bceWrong.bce) && Math.abs(bceWrong.bce - 500) < 1e-6);

  const sm = softmaxCrossEntropy([500, 500, 500], 1);
  const sum = sm.probs.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.ok(Math.abs(sm.loss - Math.log(3)) < 1e-9);
  assert.ok(Math.abs(sm.gradients[1] - (1 / 3 - 1)) < 1e-9);
  assert.equal(softmaxCrossEntropy([], 0), null);
});

test('confusionMetrics matches CO5085 slide example and handles imbalanced / zero-division cases', () => {
  const slide = confusionMetrics({ tp: 4, fp: 1, fn: 1, tn: 4 });
  assert.equal(slide.total, 10);
  assert.equal(slide.accuracy, 0.8);
  assert.equal(slide.precision, 0.8);
  assert.equal(slide.recall, 0.8);
  assert.equal(slide.specificity, 0.8);
  assert.equal(slide.balancedAccuracy, 0.8);
  assert.ok(Math.abs(slide.f1 - 0.8) < 1e-12);

  const imbalanced = confusionMetrics({ tp: 0, fp: 0, fn: 10, tn: 990 });
  assert.equal(imbalanced.accuracy, 0.99);
  assert.equal(imbalanced.precision, 0);
  assert.equal(imbalanced.recall, 0);
  assert.equal(imbalanced.f1, 0);
  assert.equal(imbalanced.balancedAccuracy, 0.5);

  assert.equal(confusionMetrics({ tp: 0, fp: 0, fn: 0, tn: 0 }), null);
});

test('activationStats detects sigmoid vanishing gradient and dead ReLU', () => {
  const sig0 = activationStats('sigmoid', 0, 5);
  assert.equal(sig0.value, 0.5);
  assert.equal(sig0.derivative, 0.25);
  assert.ok(Math.abs(sig0.chainedGradient - Math.pow(0.25, 5)) < 1e-12);
  assert.equal(sig0.status, 'vanishing');

  const reluNeg = activationStats('relu', -2, 3);
  assert.equal(reluNeg.value, 0);
  assert.equal(reluNeg.derivative, 0);
  assert.equal(reluNeg.status, 'dead');

  const leakyNeg = activationStats('leaky-relu', -2, 1);
  assert.ok(Math.abs(leakyNeg.value - -0.02) < 1e-12);
  assert.equal(leakyNeg.derivative, 0.01);

  const silu0 = activationStats('silu', 0, 1);
  assert.equal(silu0.value, 0);
  assert.equal(silu0.derivative, 0.5);

  const reluPos = activationStats('relu', 2, 10);
  assert.equal(reluPos.chainedGradient, 1);
  assert.equal(reluPos.status, 'healthy');

  assert.equal(activationStats('unknown', 0, 1), null);
});

test('conv2dStats computes output shape, separable savings, dilation, and 2-layer receptive field', () => {
  const std = conv2dStats({
    height: 32,
    width: 32,
    kernel: 3,
    stride: 1,
    padding: 1,
    dilation: 1,
    inChannels: 64,
    outChannels: 128,
  });
  assert.equal(std.outH, 32);
  assert.equal(std.outW, 32);
  assert.equal(std.standardParams, 128 * (64 * 9 + 1));
  assert.equal(std.rfTwoLayers, 5);

  const sep = conv2dStats({
    height: 32,
    width: 32,
    kernel: 3,
    stride: 1,
    padding: 1,
    inChannels: 64,
    outChannels: 128,
    separable: true,
  });
  assert.ok(sep.paramRatio < 0.13);

  const dilated = conv2dStats({
    height: 32,
    width: 32,
    kernel: 3,
    stride: 1,
    padding: 2,
    dilation: 2,
    inChannels: 64,
    outChannels: 64,
  });
  assert.equal(dilated.kEff, 5);
  assert.equal(dilated.outH, 32);
  assert.equal(conv2dStats({ height: 4, width: 4, kernel: 7, padding: 0 }), null);
});

test('attentionStats computes head dims, scaling factor, and quadratic vs projection costs', () => {
  const st = attentionStats({ seqLen: 512, dModel: 768, numHeads: 12, kernelSize: 3 });
  assert.equal(st.dHead, 64);
  assert.equal(st.scaleFactor, 8);
  assert.equal(st.attnMatrixElems, 12 * 512 * 512);
  assert.equal(st.mhaParams, 4 * 768 * 769);
  assert.equal(st.ffnParams, 2 * 768 * (4 * 768) + 5 * 768);
  assert.equal(attentionStats({ seqLen: 64, dModel: 100, numHeads: 3 }), null);
});

test('boxIouAndDice computes IoU, Dice, GIoU, and NMS threshold suppression', () => {
  const exact = boxIouAndDice([0, 0, 10, 10], [0, 0, 10, 10], 0.5);
  assert.equal(exact.iou, 1);
  assert.equal(exact.dice, 1);
  assert.equal(exact.giou, 1);
  assert.equal(exact.nmsSuppressed, true);

  const half = boxIouAndDice([0, 0, 10, 10], [5, 0, 15, 10], 0.5);
  assert.ok(Math.abs(half.iou - 50 / 150) < 1e-9);
  assert.ok(Math.abs(half.dice - 100 / 200) < 1e-9);
  assert.equal(half.nmsSuppressed, false);

  const disjoint = boxIouAndDice([0, 0, 2, 2], [4, 0, 6, 2], 0.5);
  assert.equal(disjoint.iou, 0);
  assert.ok(disjoint.giou < 0, 'Disjoint boxes must have negative GIoU');
});

test('kvCacheStats calculates MHA vs GQA vs MQA memory accurately', () => {
  const mha = kvCacheStats({ layers: 32, numQHeads: 32, numKvHeads: 32, headDim: 128, seqLen: 4096, batchSize: 1, bytesPerElem: 2 });
  assert.equal(mha.attentionKind, 'MHA');
  assert.equal(mha.totalGB, 2);

  const gqa = kvCacheStats({ layers: 32, numQHeads: 32, numKvHeads: 8, headDim: 128, seqLen: 4096, batchSize: 1, bytesPerElem: 2 });
  assert.equal(gqa.attentionKind, 'GQA');
  assert.equal(gqa.totalGB, 0.5);
  assert.equal(gqa.savingRatio, 0.75);

  const mqa = kvCacheStats({ layers: 32, numQHeads: 32, numKvHeads: 1, headDim: 128, seqLen: 4096, batchSize: 1, bytesPerElem: 2 });
  assert.equal(mqa.attentionKind, 'MQA');
  assert.equal(kvCacheStats({ layers: 32, numQHeads: 32, numKvHeads: 7, headDim: 128, seqLen: 1024 }), null);
});
