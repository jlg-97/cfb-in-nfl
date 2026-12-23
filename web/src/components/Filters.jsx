import Picker from './Picker.jsx';
import { POSITIONS } from '../lib/stats.js';
import { NFL_TEAMS, DIVISIONS } from '../lib/nflTeams.js';

function Segmented({ label, options, value, onChange }) {
  return (
    <div className="field">
      <span className="lbl">{label}</span>
      <div className="seg-group" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" className={value === v ? 'seg on' : 'seg'} aria-pressed={value === v} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Select({ id, label, value, onChange, options }) {
  return (
    <div className="field sel">
      <label className="lbl" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}

export default function Filters({ f, set, colors, schools, conferences, seasons }) {
  const divisions = DIVISIONS.filter((d) => f.nflConf === 'ALL' || d.startsWith(f.nflConf));
  const teams = NFL_TEAMS.filter((t) => (f.nflConf === 'ALL' || t.conference === f.nflConf) && (f.division === 'ALL' || t.division === f.division));

  return (
    <section className="panel filters" aria-label="Filters">
      <div className="row">
        <Segmented label="Side of ball" value={f.side} options={[['O', 'Offense'], ['D', 'Defense']]}
          onChange={(side) => set({ side, pos: 'ALL' })} />
        <Segmented label="Players" value={f.status} options={[['active', 'Active'], ['all', 'All-time']]}
          onChange={(status) => set({ status })} />
        <Picker selections={f.selections} colors={colors} schools={schools} conferences={conferences}
          onChange={(selections) => set({ selections })} />
      </div>
      <div className="row">
        <Select id="pos" label="Position" value={f.pos} onChange={(pos) => set({ pos })}
          options={POSITIONS[f.side].map((p) => [p.v, p.label])} />
        <Select id="season" label="Season" value={f.season} onChange={(season) => set({ season })}
          options={[...seasons.map((s) => [String(s), String(s)]), ['career', 'Career (all seasons)']]} />
        <Select id="nflconf" label="NFL conference" value={f.nflConf} onChange={(nflConf) => set({ nflConf, division: 'ALL', team: 'ALL' })}
          options={[['ALL', 'All'], ['AFC', 'AFC'], ['NFC', 'NFC']]} />
        <Select id="division" label="NFL division" value={f.division} onChange={(division) => set({ division, team: 'ALL' })}
          options={[['ALL', 'All'], ...divisions.map((d) => [d, d])]} />
        <Select id="team" label="NFL team" value={f.team} onChange={(team) => set({ team })}
          options={[['ALL', 'All'], ...teams.map((t) => [t.code, t.name])]} />
      </div>
    </section>
  );
}
