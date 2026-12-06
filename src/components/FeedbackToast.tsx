import { useEffect } from 'react';
import { X, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import type { Feedback } from '../lib/feedback';

export default function FeedbackToast({ feedback, onDismiss, onRetry }: { feedback: Feedback | null; onDismiss: (id: number) => void; onRetry: () => void }) {
  useEffect(() => {
    if (!feedback || feedback.kind === 'error' || feedback.kind === 'warning') return;
    const timer = window.setTimeout(() => onDismiss(feedback.id), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback, onDismiss]);
  return <div className="toast-region" aria-label="Notifikasi aplikasi">
    <div role="status" aria-live="polite" aria-atomic="true">
      {feedback && !['error', 'warning'].includes(feedback.kind) && <Toast feedback={feedback} onDismiss={onDismiss} onRetry={onRetry} />}
    </div>
    <div role="alert" aria-atomic="true">
      {feedback && ['error', 'warning'].includes(feedback.kind) && <Toast feedback={feedback} onDismiss={onDismiss} onRetry={onRetry} />}
    </div>
  </div>;
}
function Toast({ feedback, onDismiss, onRetry }: { feedback: Feedback; onDismiss: (id: number) => void; onRetry: () => void }) {
  return <div className="bloom-toast" data-kind={feedback.kind}>
    <div className="toast-icon" aria-hidden="true">{feedback.kind === 'deleted' ? <Trash2 size={23}/> : feedback.kind === 'error' || feedback.kind === 'warning' ? <AlertCircle size={25}/> : <img src="/pixel/v15/check.png" alt=""/>}</div>
    <div className="toast-copy"><strong>{feedback.title}</strong><p>{feedback.message}</p>{feedback.retry && <button type="button" className="plain toast-retry" onClick={onRetry}><RefreshCw size={15}/> Coba lagi</button>}</div>
    <button type="button" className="plain icon-only toast-close" aria-label="Tutup notifikasi" onClick={() => onDismiss(feedback.id)}><X size={17}/></button>
  </div>;
}
