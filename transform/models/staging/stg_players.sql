select
    gsis_id                      as player_id,
    display_name                 as player_name,
    position,
    position_group,
    case
        when position_group in ('QB', 'RB', 'WR', 'TE', 'OL') then 'O'
        when position_group in ('DL', 'LB', 'DB') then 'D'
        when position_group = 'SPEC' then 'ST'
    end                          as side,
    headshot                     as headshot_url,
    nullif(nullif(trim(college_name), ''), 'NA') as college_name,
    rookie_season,
    last_season,
    latest_team,
    status,
    draft_year,
    draft_round,
    draft_pick
from {{ source('nflverse', 'players') }}
where gsis_id is not null
