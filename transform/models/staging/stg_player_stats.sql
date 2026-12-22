select *
from {{ source('nflverse', 'player_stats') }}
where player_id is not null
