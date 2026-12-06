import { Trash2 } from 'lucide-react';
import Modal from './Modal';

export default function DeleteConfirm({ title, item, description, onCancel, onConfirm }: {title:string; item:string; description:string; onCancel:()=>void; onConfirm:()=>void}) {
  return <Modal title={title} onClose={onCancel} variant="danger">
    <div className="delete-illustration" aria-hidden="true"><img src="/pixel/ui/delete-basket.svg" alt=""/></div>
    <div className="delete-copy"><h3>{item}</h3><p>{description}</p><p className="delete-warning">Tindakan ini tidak dapat dibatalkan.</p></div>
    <div className="delete-actions"><button type="button" className="plain" data-initial-focus onClick={onCancel}>Batal, simpan saja</button><button type="button" className="danger-button" onClick={onConfirm}><Trash2 size={17}/> Ya, hapus</button></div>
  </Modal>;
}
