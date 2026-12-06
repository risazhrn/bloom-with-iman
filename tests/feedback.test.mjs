import test from 'node:test';
import assert from 'node:assert/strict';
import { mutationFeedback } from '../src/lib/feedback.ts';
import { gardenStage } from '../src/lib/garden.ts';
import { readFileSync } from 'node:fs';
test('successful local saves identify browser storage', () => {
  const feedback = mutationFeedback([{kind:'entry'}],false);
  assert.equal(feedback.kind,'saved');
  assert.match(feedback.message,/browser/);
});
test('cloud target and activity deletion identify acknowledged deletions', () => {
  for(const op of [{kind:'goals',removed:['id']},{kind:'activity',remove:true}]) {
    const feedback = mutationFeedback([op],true);
    assert.equal(feedback.kind,'deleted');
    assert.match(feedback.message,/cloud/);
  }
});
test('goal edits and progress additions are saved, not deleted', () => {
  assert.equal(mutationFeedback([{kind:'goals',removed:[]},{kind:'activity',remove:false}],true).kind,'saved');
});
test('garden stages follow progress and bloom only at completion', () => {
  assert.deepEqual([0,1,35,75,99,100,120].map(value=>gardenStage(value,100)),[0,1,2,3,3,4,4]);
  assert.equal(gardenStage(1,0),0);
});
test('delete actions use custom confirmation and initial focus is on cancel', () => {
  const page=readFileSync('src/features/goals/GoalsPage.tsx','utf8');
  const confirm=readFileSync('src/components/DeleteConfirm.tsx','utf8');
  assert.doesNotMatch(page,/window\.confirm/);
  assert.match(page,/<DeleteConfirm/);
  assert.match(confirm,/data-initial-focus onClick=\{onCancel\}/);
});
