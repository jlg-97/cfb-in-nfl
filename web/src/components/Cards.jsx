import { STATS, fmt } from '../lib/stats.js';

const EXTRA = { pro_bowls: { card: 'Pro Bowls (career)' } };

// Head-to-head totals for each selection.
export default function Cards({ rows, selections, colors, view, status }) {
  const groups = selections.map((_, i) => rows.filter((r) => r.sel_idx === i));
  const sum = (g, k) => g.reduce((t, r) => t + (r[k] ?? 0), 0);

  const cards = [
    { label: `${status === 'active' ? 'Active' : 'Total'} players`, values: groups.map((g) => g.length) },
    ...view.cards.map((k) => ({
      label: (STATS[k] || EXTRA[k]).card,
      decimals: STATS[k]?.decimals ?? 0,
      values: groups.map((g) => sum(g, k)),
    })),
  ];
  if (view.milestone) cards.push({ label: `${view.milestone.label} seasons`, values: groups.map((g) => sum(g, 'milestones')) });

  return (
    <section className="cards" aria-label="Head to head">
      {cards.map((c) => {
        const max = Math.max(...c.values);
        const leaders = c.values.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
        const tie = leaders.length !== 1 || selections.length < 2;
        return (
          <div className="card" key={c.label}>
            <span className="lbl">{c.label}</span>
            {selections.map((s, i) => (
              <div className="card-line" key={s.kind + s.name}>
                <span className="card-name" style={{ color: colors[i] }}>{s.name}</span>
                <span className={!tie && leaders[0] !== i ? 'num muted' : 'num'}>{fmt(c.values[i], c.decimals)}</span>
              </div>
            ))}
            {selections.length > 1 && (
              <span className="edge" style={{ color: tie ? '#4b5260' : colors[leaders[0]] }}>
                Edge: {tie ? 'Even' : selections[leaders[0]].name}
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}
