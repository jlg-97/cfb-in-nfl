-- One row per school. CFBD has a few duplicate names; keep the highest division.
select
    school,
    conference,
    classification,
    lower(color)          as color,
    lower(alternateColor) as alt_color,
    alternateNames        as alternate_names
from {{ source('cfbd', 'teams') }}
qualify row_number() over (
    partition by school
    order by classification nulls last, conference nulls last
) = 1
