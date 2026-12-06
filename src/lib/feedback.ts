export type FeedbackKind = 'saved' | 'deleted' | 'error' | 'warning' | 'synced';
export type Feedback = { id: number; kind: FeedbackKind; title: string; message: string; retry?: boolean };
export type FeedbackOperation = { kind: 'entry' } | { kind: 'goals'; removed: string[] } | { kind: 'activity'; remove: boolean };
export function mutationFeedback(operations: FeedbackOperation[], cloud: boolean): Omit<Feedback, 'id'> {
  const deletion = operations.some(op => op.kind === 'goals' ? op.removed.length > 0 : op.kind === 'activity' && op.remove);
  const destination = cloud ? 'di cloud' : 'di browser ini';
  return deletion
    ? { kind: 'deleted', title: 'Berhasil dihapus ♡', message: `Penghapusan dan perubahan terkait sudah tersimpan ${destination}.` }
    : { kind: 'saved', title: 'Berhasil disimpan ♡', message: `Perubahanmu sudah tersimpan ${destination}.` };
}
