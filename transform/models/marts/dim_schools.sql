-- Schools that have sent at least one player to the NFL, with current conference, colors,
-- and every other name people might search for (e.g. California -> Cal, Berkeley).
with search as (
    select school, unnest(alternate_names) as term from {{ ref('stg_cfbd_teams') }} where alternate_names is not null
    union
    select school, name from {{ ref('college_aliases') }}
    union
    select school, alias from {{ ref('search_aliases') }}
),

terms as (
    select school, string_agg(distinct term, '|' order by term) as search_terms
    from search
    where lower(term) <> lower(school)
    group by school
)

select
    t.school,
    coalesce(t.conference, 'Other')      as conference,
    t.classification,
    t.color,
    t.alt_color,
    terms.search_terms,
    count(distinct pc.player_id)         as nfl_players
from {{ ref('stg_cfbd_teams') }} t
join {{ ref('int_player_college') }} pc on pc.school = t.school
left join terms on terms.school = t.school
group by all
