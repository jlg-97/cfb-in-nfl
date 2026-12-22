-- Every name a school can appear under -> its official CFBD school name.
-- Sources: the CFBD name itself, CFBD's alternate names, and our manual alias list.
with all_names as (
    select school, school as name from {{ ref('stg_cfbd_teams') }}
    union
    select school, unnest(alternate_names) as name
    from {{ ref('stg_cfbd_teams') }}
    where alternate_names is not null
    union
    select school, name from {{ ref('college_aliases') }}
)

select n.name, n.school
from all_names n
join {{ ref('stg_cfbd_teams') }} t using (school)
-- if two schools share a name, prefer the higher division (FBS first)
qualify row_number() over (partition by n.name order by t.classification nulls last, n.school) = 1
