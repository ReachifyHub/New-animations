import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOTS,
  TOTAL_FRAMES,
  filterShots,
  findShotAtTime,
  formatTimecode,
  frameToSeconds,
  getProgressPercent,
  secondsToFrame,
} from './shots.ts';

test('SHOTS covers frames 0..1718 continuously without gaps or overlaps', () => {
  assert.equal(SHOTS.length, 18);
  assert.equal(SHOTS[0].startFrame, 0);
  assert.equal(SHOTS[SHOTS.length - 1].endFrame, TOTAL_FRAMES - 1);
  for (let i = 1; i < SHOTS.length; i++) {
    assert.equal(SHOTS[i].startFrame, SHOTS[i - 1].endFrame + 1);
  }
});

test('findShotAtTime maps timestamps accurately across act boundaries', () => {
  assert.equal(findShotAtTime(0).id, 'hook_grave');
  assert.equal(findShotAtTime(19.6).id, 'dress_corpse');
  assert.equal(findShotAtTime(45.95).id, 'twist_sting');
  assert.equal(findShotAtTime(57.2).id, 'payoff');
});

test('secondsToFrame and frameToSeconds round-trip cleanly', () => {
  assert.equal(secondsToFrame(-2), 0);
  assert.equal(secondsToFrame(999), TOTAL_FRAMES - 1);
  assert.equal(secondsToFrame(frameToSeconds(1377)), 1377);
});

test('formatTimecode formats minutes, seconds, and tenths', () => {
  assert.equal(formatTimecode(0), '0:00.0');
  assert.equal(formatTimecode(45.9), '0:45.9');
  assert.equal(formatTimecode(62.35), '1:02.3');
});

test('filterShots filters by act and search query', () => {
  assert.equal(filterShots(SHOTS, 'hook', '').length, 6);
  assert.equal(filterShots(SHOTS, 'trial', '').length, 8);
  assert.equal(filterShots(SHOTS, 'twist', '').length, 4);
  const guilty = filterShots(SHOTS, 'all', 'guilty');
  assert.equal(guilty.length, 1);
  assert.equal(guilty[0].id, 'verdict_guilty');
});

test('getProgressPercent clamps cleanly to 0..100', () => {
  assert.equal(getProgressPercent(-5, 57.29), 0);
  assert.equal(getProgressPercent(100, 57.29), 100);
  assert.ok(Math.abs(getProgressPercent(28.645, 57.29) - 50) < 0.01);
});
