-- Fails if more than 5% of players can't be matched to a CFBD school.
-- When it fails, run the query in analyses/unmatched_colleges.sql and add the top names to seeds/college_aliases.csv.
select
    count(*) filter (where not college_matched) * 1.0 / count(*) as unmatched_share
from {{ ref('dim_players') }}
having unmatched_share > 0.05
