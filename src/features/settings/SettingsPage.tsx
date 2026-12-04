import { BookOpen, Cloud, LogOut, Shield } from 'lucide-react';
import PageIntro from '../../components/layout/PageIntro';
import PixelIcon from '../../components/ui/PixelIcon';
import type { Session } from '@supabase/supabase-js';

type SettingsPageProps = {
  session: Session | null;
  cloudEnabled: boolean;
  status: string;
  lastSync: Date | null;
  onRetry: () => void;
  onSignOut: () => void;
};

export default function SettingsPage({
  session,
  cloudEnabled,
  status,
  lastSync,
  onRetry,
  onSignOut,
}: SettingsPageProps) {
  const fullName = session?.user.user_metadata?.full_name || 'My little space';
  const email = session?.user.email || 'Demo lokal, tanpa akun';

  return (
    <>
      <PageIntro
        page="Settings"
        title="My little space"
        subtitle="Pengaturan sederhana untuk menjaga akun dan catatanmu tetap aman."
      />

      <section className="paper card-soft">
        <div className="section-title">
          <div>
            <p className="kicker">ACCOUNT</p>
            <h2>Account & privacy</h2>
          </div>
          <small className="bubble">{cloudEnabled ? 'Cloud sync' : 'Demo lokal'}</small>
        </div>
        <div className="account-profile">
          <div className="profile-initial">{fullName.slice(0, 1).toUpperCase()}</div>
          <div>
            <strong>{fullName}</strong>
            <p>{email}</p>
          </div>
        </div>
        <div className="privacy-grid">
          <div className="tiny-info">
            <Shield size={18} aria-hidden="true" />
            <div>
              <strong>Privasi terjaga</strong>
              <p>
                Akses cloud dibatasi pada akunmu. Perubahan yang belum tersinkron dapat tersimpan sementara di browser ini; hindari perangkat bersama.
              </p>
            </div>
          </div>
          <div className="tiny-info">
            <Cloud size={18} aria-hidden="true" />
            <div>
              <strong>Sinkron antar perangkat</strong>
              <p>Kalau login dengan akun yang sama, data akan ikut terbawa.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="paper settings-sync">
        <p className="kicker">CLOUD SYNC</p>
        <div className="sync-detail" data-ok={status.startsWith('Tersinkronisasi')}>
          <PixelIcon name="cloud" />
          <div>
            <strong>{status || 'Memuat catatan…'}</strong>
            <p>
              {lastSync
                ? `Sinkron terakhir pada sesi ini: ${lastSync.toLocaleString('id-ID')}`
                : 'Belum ada sinkronisasi cloud pada sesi ini.'}
            </p>
          </div>
          {cloudEnabled && (
            <button type="button" className="plain" onClick={onRetry}>Sinkronkan</button>
          )}
        </div>
        <div className="device-current">
          <BookOpen size={22} aria-hidden="true" />
          <div>
            <strong>Browser ini</strong>
            <p>{cloudEnabled ? 'Akun yang sama dapat digunakan di perangkat lain.' : 'Data demo tersimpan di browser ini.'}</p>
          </div>
          <small className="bubble">Perangkat saat ini</small>
        </div>
        {cloudEnabled && (
          <button type="button" onClick={onSignOut}>
            <LogOut size={16} /> Logout
          </button>
        )}
      </section>
    </>
  );
}
