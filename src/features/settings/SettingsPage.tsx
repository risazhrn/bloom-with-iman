import { Cloud, LogOut, Monitor, RefreshCw, UserRound } from 'lucide-react';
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

      <section className="paper card-soft settings-account">
        <div className="section-title">
          <div>
            <p className="kicker">ACCOUNT</p>
            <h2 className="settings-title"><UserRound size={24} aria-hidden="true" /> Account & privacy <span aria-hidden="true">♡</span></h2>
          </div>
          <small className="bubble"><Cloud size={15} aria-hidden="true" />{cloudEnabled ? 'Cloud sync' : 'Demo lokal'}</small>
        </div>
        <div className="account-profile">
          <div className="profile-initial" aria-hidden="true">{fullName.slice(0, 1).toUpperCase()}</div>
          <div>
            <strong>{fullName}</strong>
            <p>{email}</p>
          </div>
        </div>
        <div className="privacy-grid">
          <div className="tiny-info">
            <img className="settings-info-art" src="/pixel/ui/privacy-heart.svg" alt="" />
            <div>
              <strong>{cloudEnabled ? 'Privasi terjaga' : 'Penyimpanan lokal'}</strong>
              <p>
                {cloudEnabled ? 'Akses cloud dibatasi pada akunmu. Perubahan yang belum tersinkron dapat tersimpan sementara di browser ini; hindari perangkat bersama.' : 'Catatan demo tersimpan di browser ini. Hindari menyimpan informasi pribadi pada perangkat bersama.'}
              </p>
            </div>
          </div>
          <div className="tiny-info">
            <img className="settings-info-art" src="/pixel/ui/sync-devices.svg" alt="" />
            <div>
              <strong>{cloudEnabled ? 'Sinkron antar perangkat' : 'Mode demo'}</strong>
              <p>{cloudEnabled ? 'Kalau login dengan akun yang sama, data akan ikut terbawa.' : 'Sinkronisasi antar perangkat belum aktif.'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="paper settings-sync">
        <div className="section-title settings-sync-heading">
          <div>
            <p className="kicker">{cloudEnabled ? 'CLOUD SYNC' : 'LOCAL STORAGE'}</p>
            <h2 className="settings-title"><PixelIcon name="cloud" /> {cloudEnabled ? 'Sinkronisasi cloud' : 'Penyimpanan lokal'} <span aria-hidden="true">♡</span></h2>
          </div>
        </div>
        <div className="sync-detail" data-ok={status.startsWith('Tersinkronisasi')}>
          <PixelIcon name="cloud" />
          <div>
            <strong>{status || 'Memuat catatan…'}</strong>
            <p>
              {lastSync
                ? `Sinkron terakhir pada sesi ini: ${lastSync.toLocaleString('id-ID')}`
                : cloudEnabled ? 'Belum ada sinkronisasi cloud pada sesi ini.' : 'Data disimpan di browser ini.'}
            </p>
          </div>
          {cloudEnabled && (
            <button type="button" className="settings-sync-action" onClick={onRetry}><RefreshCw size={17} aria-hidden="true" /> Sinkronkan</button>
          )}
        </div>
        <div className="device-current">
          <Monitor size={22} aria-hidden="true" />
          <div>
            <strong>Browser ini</strong>
            <p>{cloudEnabled ? 'Akun yang sama dapat digunakan di perangkat lain.' : 'Data demo tersimpan di browser ini.'}</p>
          </div>
          <small className="bubble">Perangkat saat ini</small>
        </div>
        {cloudEnabled && (
          <button type="button" className="plain logout-action" onClick={onSignOut}>
            <LogOut size={16} /> Logout
          </button>
        )}
      </section>
    </>
  );
}
