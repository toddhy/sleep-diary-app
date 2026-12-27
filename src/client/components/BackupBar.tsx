import { BACKUP_URLS } from '../api.js';

export function BackupBar() {
  const linkStyle = {
    display: 'inline-block',
    padding: '6px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: '4px',
    textDecoration: 'none',
    color: '#0f172a',
    background: '#ffffff',
    fontSize: '0.85rem',
    fontWeight: 500,
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 500 }}>Export backup:</span>
      <a href={BACKUP_URLS.sqlite} download style={linkStyle}>
        SQLite (.db)
      </a>
      <a href={BACKUP_URLS.json} download style={linkStyle}>
        JSON
      </a>
      <a href={BACKUP_URLS.csv} download style={linkStyle}>
        CSV
      </a>
    </div>
  );
}
