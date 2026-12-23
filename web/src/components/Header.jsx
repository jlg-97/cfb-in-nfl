import { SITE_NAME, KOFI_URL } from '../config.js';

const fmtTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles', weekday: 'short', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
      }).replace(/ (PST|PDT)$/, ' PT')
    : '…';

export default function Header({ route, meta }) {
  const link = (r, label) => (
    <a href={`#/${r}`} className={route === r ? 'nav-link active' : 'nav-link'} aria-current={route === r ? 'page' : undefined}>
      {label}
    </a>
  );
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a href="#/stats" className="brand">{SITE_NAME}</a>
        <nav aria-label="Main" className="nav">
          {link('stats', 'Stats')}
          {link('compare', 'Compare')}
          {link('about', 'About / FAQ')}
        </nav>
        <div className="header-right">
          <div className="freshness">
            <span><strong>Data as of</strong> {fmtTime(meta?.data_as_of)}</span>
            <span><strong>Last checked</strong> {fmtTime(meta?.last_checked)}</span>
          </div>
          <a className="coffee" href={KOFI_URL} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 8h1a4 4 0 0 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" /><path d="M6 2v2M10 2v2M14 2v2" />
            </svg>
            Buy me a coffee
          </a>
        </div>
      </div>
    </header>
  );
}
