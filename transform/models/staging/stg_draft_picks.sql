-- One row per drafted player (latest draft if a player appears twice)
select
    gsis_id    as player_id,
    season     as draft_season,
    nullif(trim(college), '') as draft_college,
    probowls,
    allpro,
    hof
from {{ source('nflverse', 'draft_picks') }}
where gsis_id is not null
qualify row_number() over (partition by gsis_id order by season desc) = 1
