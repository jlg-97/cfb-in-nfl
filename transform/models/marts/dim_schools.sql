-- Schools that have sent at least one player to the NFL, with current conference and colors.
select
    t.school,
    coalesce(t.conference, 'Other')      as conference,
    t.classification,
    t.color,
    t.alt_color,
    count(distinct pc.player_id)         as nfl_players
from {{ ref('stg_cfbd_teams') }} t
join {{ ref('int_player_college') }} pc on pc.school = t.school
group by all
