with current_season as (
    select max(season) as season from {{ ref('stg_player_stats') }}
)

select
    p.player_id,
    p.player_name,
    p.position,
    p.position_group,
    p.side,
    p.headshot_url,
    coalesce(pc.school, pc.college_raw, 'Unknown') as college,   -- shown on the site
    pc.school is not null                          as college_matched,
    coalesce(s.conference, 'Other')                as college_conference,
    s.color                                        as college_color,
    s.alt_color                                    as college_alt_color,
    p.latest_team,
    t.conference                                   as nfl_conference,
    t.division                                     as nfl_division,
    p.rookie_season,
    p.last_season,
    p.last_season = cs.season                      as is_active,
    p.draft_year,
    p.draft_round,
    p.draft_pick,
    coalesce(d.probowls, 0)                        as pro_bowls,
    coalesce(d.allpro, 0)                          as all_pros
from {{ ref('stg_players') }} p
cross join current_season cs
left join {{ ref('int_player_college') }} pc using (player_id)
left join {{ ref('dim_schools') }} s on s.school = pc.school
left join {{ ref('stg_draft_picks') }} d using (player_id)
left join {{ ref('nfl_teams') }} t on t.team = p.latest_team
-- only players who have recorded at least one stat
where p.player_id in (select distinct player_id from {{ ref('stg_player_stats') }})
