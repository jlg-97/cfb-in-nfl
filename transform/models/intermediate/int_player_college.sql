-- Each player's final college, matched to a CFBD school.
-- Draft data lists the college from a player's final year, so it wins over the players file,
-- which can list several schools ("Utah; Snow").
with base as (
    select
        p.player_id,
        coalesce(d.draft_college, trim(split_part(p.college_name, ';', 1))) as college_raw
    from {{ ref('stg_players') }} p
    left join {{ ref('stg_draft_picks') }} d using (player_id)
),

candidates as (
    select
        player_id,
        college_raw,
        {{ clean_college('college_raw') }} as college_clean,
        {{ strip_suffix('college_raw') }}  as college_stripped
    from base
)

select
    c.player_id,
    c.college_raw,
    coalesce(a.school, b.school, s.school) as school
from candidates c
left join {{ ref('int_college_names') }} a on a.name = c.college_raw
left join {{ ref('int_college_names') }} b on b.name = c.college_clean
left join {{ ref('int_college_names') }} s on s.name = c.college_stripped
