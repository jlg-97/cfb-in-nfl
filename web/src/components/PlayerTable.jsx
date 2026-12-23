import { useMemo, useState, useEffect } from 'react';
import { STATS, fmt } from '../lib/stats.js';

const PAGE = 100;
const TEXT_COLS = [
  { key: 'player_name', label: 'Player' },
  { key: 'position', label: 'Pos' },
  { key: 'college', label: 'College' },
  { key: 'team', label: 'NFL team' },
];

export default function PlayerTable({ rows, view, colors, defaultSort }) {
  const [sort, setSort] = useState({ key: defaultSort, dir: 'desc' });
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { setSort({ key: defaultSort, dir: 'desc' }); }, [defaultSort]);
  useEffect(() => { setShown(PAGE); }, [rows]);

  // A player can match two selections (e.g. Ohio State and Big Ten); list him once.
  const players = useMemo(() => {
    const seen = new Map();
    for (const r of rows) if (!seen.has(r.player_id)) seen.set(r.player_id, r);
    const list = [...seen.values()];
    const { key, dir } = sort;
    const sign = dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const x = a[key], y = b[key];
      if (typeof x === 'string' || typeof y === 'string') return sign * String(x ?? '').localeCompare(String(y ?? ''));
      return sign * ((x ?? -Infinity) - (y ?? -Infinity));
    });
  }, [rows, sort]);

  const cols = [...TEXT_COLS, ...view.cols.map((k) => ({ key: k, label: STATS[k].label, num: true, decimals: STATS[k].decimals ?? 0 }))];

  const header = (c) => {
    const active = sort.key === c.key;
    const click = () =>
      setSort(active ? { key: c.key, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { key: c.key, dir: c.num ? 'desc' : 'asc' });
    return (
      <th key={c.key} scope="col" className={c.num ? 'num-col' : ''} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" className="sort-btn" onClick={click}>
          {c.label} {active ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
        </button>
      </th>
    );
  };

  return (
    <section className="table-section" aria-label="Player stats">
      <div className="table-head">
        <h2>{players.length.toLocaleString()} players</h2>
        <span className="hint">Select a column header to sort</span>
      </div>
      <div className="table-scroll">
        <table className="t">
          <thead><tr>{cols.map(header)}</tr></thead>
          <tbody>
            {players.slice(0, shown).map((r) => (
              <tr key={r.player_id}>
                <th scope="row">{r.player_name}</th>
                <td>{r.position}</td>
                <td style={{ color: r.sel_idx >= 0 ? colors[r.sel_idx] : undefined, fontWeight: 600 }}>{r.college}</td>
                <td>{r.team}</td>
                {view.cols.map((k) => <td key={k} className="num-col">{fmt(r[k], STATS[k].decimals ?? 0)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {players.length > shown && (
        <button type="button" className="more" onClick={() => setShown(shown + PAGE)}>
          Show {Math.min(PAGE, players.length - shown)} more
        </button>
      )}
      {players.length === 0 && <p className="empty">No players match these filters.</p>}
    </section>
  );
}
