import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMING_UP_MANUAL_IDLE_DELAY_MS,
  computeVisualCloneCount,
  createInitialCarouselState,
  normalizeLoopScrollLeft,
  shouldAdvanceAutoScroll,
  stepAutoScrollOffset,
} from './carousel';

test('shouldAdvanceAutoScroll pauses for hover, drag, touch, focus, visibility, reduced motion, and manual idle window', () => {
  const active = {
    ...createInitialCarouselState(),
    loopWidth: 1120,
    containerWidth: 900,
  };

  assert.equal(shouldAdvanceAutoScroll(active, 5000), true);
  assert.equal(shouldAdvanceAutoScroll({...active, isReducedMotion: true}, 5000), false);
  assert.equal(shouldAdvanceAutoScroll({...active, isVisible: false}, 5000), false);
  assert.equal(shouldAdvanceAutoScroll({...active, isHovered: true}, 5000), false);
  assert.equal(shouldAdvanceAutoScroll({...active, isDragging: true}, 5000), false);
  assert.equal(shouldAdvanceAutoScroll({...active, isTouching: true}, 5000), false);
  assert.equal(shouldAdvanceAutoScroll({...active, isFocusPaused: true}, 5000), false);

  const idleUntil = 5000 + COMING_UP_MANUAL_IDLE_DELAY_MS;
  assert.equal(
    shouldAdvanceAutoScroll({...active, manualIdleUntil: idleUntil}, 5500),
    false,
  );
  assert.equal(
    shouldAdvanceAutoScroll({...active, manualIdleUntil: idleUntil}, idleUntil),
    true,
  );
});

test('normalizeLoopScrollLeft wraps both positive and negative values cleanly into [0, loopWidth)', () => {
  assert.equal(normalizeLoopScrollLeft(0, 1000), 0);
  assert.equal(normalizeLoopScrollLeft(450, 1000), 450);
  assert.equal(normalizeLoopScrollLeft(1000, 1000), 0);
  assert.equal(normalizeLoopScrollLeft(1235.5, 1000), 235.5);
  assert.equal(normalizeLoopScrollLeft(-120, 1000), 880);
  assert.equal(normalizeLoopScrollLeft(400, 0), 0);
});

test('stepAutoScrollOffset accumulates sub-pixel movement, clamps frame spikes, and wraps seamlessly', () => {
  // 16ms frame at 40 px/s -> 0.64px advance preserved cleanly
  const afterFirstFrame = stepAutoScrollOffset(0, 16, 1000, 40);
  assert.ok(Math.abs(afterFirstFrame - 0.64) < 1e-6);

  // Frame spike (e.g. 5000ms tab background) clamped to 64ms max (2.56px)
  const afterSpike = stepAutoScrollOffset(100, 5000, 1000, 40);
  assert.ok(Math.abs(afterSpike - 102.56) < 1e-6);

  // Crosses loop boundary seamlessly without jump
  const wrapped = stepAutoScrollOffset(999, 50, 1000, 40);
  assert.ok(Math.abs(wrapped - 1) < 1e-6);
});

test('computeVisualCloneCount ensures full viewport coverage for seamless looping', () => {
  assert.equal(computeVisualCloneCount(1120, 904), 1);
  assert.equal(computeVisualCloneCount(500, 1200), 3);
  assert.equal(computeVisualCloneCount(0, 900), 1);
});
