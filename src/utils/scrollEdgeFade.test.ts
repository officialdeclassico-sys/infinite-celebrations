import test from 'node:test';
import assert from 'node:assert/strict';
import {computeHorizontalEdgeFadeState} from './scrollEdgeFade';

test('returns no edge fades when content fits within container', () => {
  assert.deepEqual(computeHorizontalEdgeFadeState(0, 320, 320), {
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });

  assert.deepEqual(computeHorizontalEdgeFadeState(0, 321, 320), {
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });
});

test('fades only right edge when overflowing and at start position', () => {
  assert.deepEqual(computeHorizontalEdgeFadeState(0, 800, 360), {
    canScrollLeft: false,
    canScrollRight: true,
    hasOverflow: true,
  });
});

test('fades both horizontal edges when scrolled mid-track', () => {
  assert.deepEqual(computeHorizontalEdgeFadeState(140, 800, 360), {
    canScrollLeft: true,
    canScrollRight: true,
    hasOverflow: true,
  });
});

test('fades only left edge when scrolled to the far right end', () => {
  assert.deepEqual(computeHorizontalEdgeFadeState(440, 800, 360), {
    canScrollLeft: true,
    canScrollRight: false,
    hasOverflow: true,
  });

  assert.deepEqual(computeHorizontalEdgeFadeState(439, 800, 360), {
    canScrollLeft: true,
    canScrollRight: false,
    hasOverflow: true,
  });
});

test('handles invalid or zero dimensions safely without throwing', () => {
  assert.deepEqual(computeHorizontalEdgeFadeState(Number.NaN, 500, 300), {
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });

  assert.deepEqual(computeHorizontalEdgeFadeState(0, 500, 0), {
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });
});
