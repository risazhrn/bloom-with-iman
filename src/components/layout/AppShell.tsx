import type { ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';
import type { PageName } from '../../types';
import { NAV_ITEMS } from '../../lib/constants';
import { formatDate } from '../../lib/date';
import PixelAsset from '../ui/PixelAsset';
import PixelIcon from '../ui/PixelIcon';

type AppShellProps = {
  page: PageName;
  today: string;
  status: string;
  isDemo: boolean;
  onNavigate: (page: PageName) => void;
  onRetry: () => void;
  notice?: string;
  children: ReactNode;
};

function Sidebar({ page, onNavigate }: Pick<AppShellProps, 'page' | 'onNavigate'>) {
  return (
    <aside className="app-sidebar">
      <div className="brand">
        <img className="reference-logo" src="/pixel/v17/mosque-moon.png" alt="" />
        <div>
          Bloom with Iman
          <small>My spiritual diary</small>
        </div>
      </div>
      <nav aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.name}
            aria-current={page === item.name ? 'page' : undefined}
            className={`${page === item.name ? 'active' : ''} ${item.name === 'Settings' ? 'nav-settings' : ''}`.trim()}
            onClick={() => onNavigate(item.name)}
          >
            <span className="nav-pixel">
              <PixelAsset name={item.name.toLowerCase()} className="reference-nav-icon" />
            </span>
            <span className="nav-label">{item.name}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-garden" aria-hidden="true">
        <img src="/pixel/v17/tulip-trio.png" alt="" />
      </div>
    </aside>
  );
}

export default function AppShell({
  page,
  today,
  status,
  isDemo,
  onNavigate,
  onRetry,
  notice,
  children,
}: AppShellProps) {
  const isSuccess = status.startsWith('Tersinkronisasi') || status.startsWith('Tersimpan');
  const isError = status.toLowerCase().includes('belum berhasil');
  const isSaving = status.startsWith('Menyimpan');

  return (
    <div className="shell">
      <Sidebar page={page} onNavigate={onNavigate} />
      <main className="app-main" data-page={page}>
        <header className="app-header">
          <div className="app-header-date">
            <span className="mobile-brand">Bloom with Iman</span>
            <span className="header-date-line"><CalendarDays size={17} aria-hidden="true" />{formatDate(today)}</span>
          </div>
          <div className="sync">
            <span
              role="status"
              aria-live="polite"
              className={`sync-pill ${isSuccess ? 'sync-success' : isError ? 'sync-error' : isSaving ? 'sync-saving' : 'sync-neutral'}`}
            >
              <PixelIcon name="cloud" className="sync-pixel" />
              {status || 'Memuat catatan…'}
            </span>
            {isError && (
              <button type="button" className="plain sync-retry" onClick={onRetry}>
                Coba lagi
              </button>
            )}
          </div>
        </header>
        {isDemo && <div className="demo">Mode demo aktif. Data disimpan di browser ini, bukan di cloud.</div>}
        {notice && <div className="migration-notice" role="status">{notice}</div>}
        {children}
      </main>
    </div>
  );
}
