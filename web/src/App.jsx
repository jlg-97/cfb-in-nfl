import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Filters from './components/Filters.jsx';
import Cards from './components/Cards.jsx';
import PlayerTable from './components/PlayerTable.jsx';
import About from './components/About.jsx';
import { query } from './lib/db.js';
import { buildQuery, getView, POSITIONS } from './lib/stats.js';
import { allowedTeams } from './lib/nflTeams.js';
import { assignColors } from './lib/colors.js';

const readRoute = () => (window.location.hash.replace('#/', '') || 'stats').split('?')[0];

const DEFAULTS = {
  stats: { selections: [], side: 'O', pos: 'ALL' },
  compare: { selections: [{ kind: 'school', name: 'Ohio State' }, { kind: 'school', name: 'LSU' }], side: 'O', pos: 'WR' },
};
const base = { status: 'active', season: null, nflConf: 'ALL', division: 'ALL', team: 'ALL' };

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [meta, setMeta] = useState(null);
  const [lookups, setLookups] = useState(null); // schools, conferences, seasons, colors
  const [filters, setFilters] = useState({ stats: { ...base, ...DEFAULTS.stats }, compare: { ...base, ...DEFAULTS.compare } });
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // First load: start the in-browser database and read the lookup lists.
  useEffect(() => {
    fetch('data/meta.json').then((r) => r.json()).then(setMeta).catch(() => {});
    (async () => {
      try {
        const schoolRows = await query('select school, conference, color, alt_color, search_terms from dim_schools order by nfl_players desc');
        const seasonRows = await query('select distinct season::INTEGER as season from fct_player_season order by 1 desc');
        const seasons = seasonRows.map((r) => r.season);
        setLookups({
          schools: schoolRows.map((r) => ({ name: r.school, terms: r.search_terms ? r.search_terms.split('|') : [] })),
          conferences: [...new Set(schoolRows.map((r) => r.conference))].filter((c) => c && c !== 'Other').sort(),
          schoolColors: Object.fromEntries(schoolRows.map((r) => [r.school, r])),
          seasons,
        });
        setFilters((f) => ({
          stats: { ...f.stats, season: f.stats.season ?? String(seasons[0]) },
          compare: { ...f.compare, season: f.compare.season ?? String(seasons[0]) },
        }));
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const page = route === 'compare' ? 'compare' : 'stats';
  const f = filters[page];
  const set = (patch) => setFilters((all) => ({ ...all, [page]: { ...all[page], ...patch } }));
  const view = getView(f.side, f.pos);
  const colors = useMemo(() => (lookups ? assignColors(f.selections, lookups.schoolColors) : []), [f.selections, lookups]);

  // Re-run the query whenever a filter changes.
  useEffect(() => {
    if (!lookups || !f.season || route === 'about') return;
    if (page === 'compare' && f.selections.length === 0) { setRows([]); return; }
    let stale = false;
    setBusy(true);
    query(buildQuery({ ...f, teams: allowedTeams(f) }))
      .then((r) => { if (!stale) { setRows(r); setError(null); } })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setBusy(false));
    return () => { stale = true; };
  }, [f, lookups, route, page]);

  const posLabel = POSITIONS[f.side].find((p) => p.v === f.pos)?.label;
  const subtitle = [
    f.side === 'O' ? 'Offense' : 'Defense',
    posLabel,
    f.status === 'active' ? 'Active players' : 'All-time',
    f.season === 'career' ? 'Career totals' : f.season ? `${f.season} regular season` : null,
  ].filter(Boolean).join(' · ');
  const title =
    page === 'compare'
      ? f.selections.map((s) => s.name).join(' vs ') || 'Pick schools or conferences to compare'
      : f.selections.map((s) => s.name).join(', ') || 'Every NFL player, by college';
  const defaultSort = view.cols.includes(view.cards[0]) ? view.cards[0] : 'games';

  return (
    <>
      <Header route={route} meta={meta} />
      <main className="wrap main">
        {route === 'about' ? (
          <About />
        ) : (
          <>
            <div className="page-head">
              <div>
                <span className="lbl">{page === 'compare' ? 'Compare' : 'Stats'}</span>
                <h1>{title}</h1>
                <p className="sub">{subtitle}</p>
              </div>
              {busy && <span className="status">{lookups ? 'Updating…' : 'Loading stats…'}</span>}
            </div>
            {error && <p className="error">Something went wrong: {error}</p>}
            {lookups && (
              <Filters f={f} set={set} colors={colors} schools={lookups.schools} conferences={lookups.conferences} seasons={lookups.seasons} />
            )}
            {page === 'compare' && f.selections.length > 0 && rows.length > 0 && (
              <Cards rows={rows} selections={f.selections} colors={colors} view={view} status={f.status} />
            )}
            {(page === 'stats' || f.selections.length > 0) && lookups && (
              <PlayerTable rows={rows} view={view} colors={colors} defaultSort={defaultSort} />
            )}
          </>
        )}
        <footer className="foot">
          <span>Data from nflverse and CollegeFootballData. Schools are grouped by current conference and each player's last college.</span>
          <a href="#/about">How this works</a>
        </footer>
      </main>
    </>
  );
}
