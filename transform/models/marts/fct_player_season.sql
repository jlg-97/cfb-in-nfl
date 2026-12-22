-- One row per player, season and season type (REG or POST).
-- A player traded mid-season gets one row, credited to the last team he played for.
select
    player_id,
    season,
    season_type,
    arg_max(team, week)                  as team,
    count(distinct game_id)              as games,

    -- passing
    sum(completions)                     as completions,
    sum(attempts)                        as pass_attempts,
    sum(passing_yards)                   as passing_yards,
    sum(passing_tds)                     as passing_tds,
    sum(passing_interceptions)           as interceptions_thrown,

    -- rushing
    sum(carries)                         as carries,
    sum(rushing_yards)                   as rushing_yards,
    sum(rushing_tds)                     as rushing_tds,

    -- receiving
    sum(targets)                         as targets,
    sum(receptions)                      as receptions,
    sum(receiving_yards)                 as receiving_yards,
    sum(receiving_tds)                   as receiving_tds,

    -- defense
    sum(def_tackles_solo)                as solo_tackles,
    sum(def_tackle_assists)              as assisted_tackles,
    sum(def_tackles_solo) + sum(def_tackle_assists) as total_tackles,
    sum(def_tackles_for_loss)            as tackles_for_loss,
    sum(def_sacks)                       as sacks,
    sum(def_qb_hits)                     as qb_hits,
    sum(def_interceptions)               as interceptions,
    sum(def_pass_defended)               as passes_defended,
    sum(def_fumbles_forced)              as forced_fumbles,
    sum(def_tds)                         as defensive_tds,

    -- kicking and punting
    sum(fg_made)                         as fg_made,
    sum(fg_att)                          as fg_attempts,
    sum(pat_made)                        as pat_made,
    sum(pt_att)                          as punts,
    sum(pt_yards)                        as punt_yards
from {{ ref('stg_player_stats') }}
-- a handful of stat rows belong to players missing from the players file; skip them
where player_id in (select player_id from {{ ref('stg_players') }})
group by player_id, season, season_type
