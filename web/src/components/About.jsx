import { SITE_NAME, KOFI_URL } from '../config.js';

export default function About() {
  return (
    <article className="about">
      <h1>About {SITE_NAME}</h1>
      <p>
        {SITE_NAME} tracks how every college football program's alumni perform in the NFL. Pick schools or
        conferences, filter by position and NFL team, and compare them side by side.
      </p>

      <h2>Where does the data come from?</h2>
      <p>
        NFL stats come from <a href="https://github.com/nflverse">nflverse</a>, a free, open source NFL data project.
        School conferences and colors come from <a href="https://collegefootballdata.com">CollegeFootballData.com</a>.
      </p>

      <h2>How often is it updated?</h2>
      <p>
        The site checks for new data every night, and every 30 minutes on game days. New stats usually appear a few
        hours after games end. The times at the top of every page show when the data last changed and when the site
        last checked.
      </p>

      <h2>Which school does a player count for?</h2>
      <p>
        The last college he played for. Players who transferred count only for their final school, and junior college
        stops are not counted.
      </p>

      <h2>Which conference does a school count in?</h2>
      <p>
        The conference it plays in today, for every season. For example, USC counts as Big Ten even for players who
        left before USC joined the Big Ten in 2024.
      </p>

      <h2>What counts as active?</h2>
      <p>A player who has recorded a stat in the current NFL season.</p>

      <h2>Why are a few players missing a school?</h2>
      <p>About 1% of players have a college name we could not match to a program yet. We add fixes regularly.</p>

      <h2>Support the site</h2>
      <p>
        {SITE_NAME} is free and ad free. If you enjoy it, you can <a href={KOFI_URL}>buy me a coffee</a>.
      </p>
    </article>
  );
}
