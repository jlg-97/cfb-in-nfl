-- Colleges that didn't match a CFBD school, most common first.
select pc.college_raw, count(*) as players
from {{ ref('int_player_college') }} pc
where pc.school is null and pc.college_raw is not null
group by 1
order by 2 desc
limit 50
