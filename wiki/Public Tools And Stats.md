# Public Tools And Stats

Parent index: [[Home|PBO Site Wiki]]

This page covers public-facing tools and stats surfaces that are not owned by one league workflow.

## Matchup Prep

Matchup Prep lives at `/matchup-prep` and can be opened directly or from match pages with a `matchId` query param.

It is a planning surface that uses live league data and user preferences. Preferences are saved through `/api/preferences` with the page key `matchup-prep`.

The matchup speed calculator defaults both sides to level 50 for Season 11 and
later planning. Other speed calculator behavior remains unchanged.

For Season 12 and later National Dex seasons, Matchup Prep uses the Regulation
M-D move-compatibility additions and shows the updated move accuracy and Rock
Slide flinch chance. It also uses the updated Flash Fire and Stalwart
descriptions. These updates are scoped to the season's moveset format; earlier
seasons and Scarlet/Violet seasons keep their existing move data. Move detail
pages label the Regulation M-D values as applying to National Dex Season 12+.

The page header links to the external Nimbasa City Post VGC Damage Calculator
and displays attribution beside the link. The external tool opens in a new tab.

Relevant files:

- `src/app/matchup-prep/page.tsx`
- `src/app/matchup-prep/matchup-prep-client.tsx`
- `src/app/api/preferences/route.ts`

## Draft Planner Preferences

The draft planner also uses `/api/preferences` with the page key `draft-planner`. Panel visibility and saved planning state should be treated as user-specific tool state, not league data.

Season 12 and later National Dex draft planning uses the same Regulation M-D
move compatibility overlay and ability descriptions as Matchup Prep.

See [[Draft Planner]].

## Leaderboards And Elo Tracker

Leaderboards live at `/leaderboards` and include coach/Pokemon ranking surfaces. Pokemon detail pages can link into the all-time Pokemon ranking source.

The Comprehensive Leaderboard lives at `/leaderboards/comprehensive`. It lets
visitors select any public season and ranks each team's Pokemon separately by
total kills across every visible division in that season. The current season is
selected by default, and an All Seasons option combines every public season.
Overall, regular-season, and playoff tabs use the standard PBO playoff week
boundary (`week > 100`). The Pokemon search filters the active tab by species
name while keeping each matching team's entry separate. Division, team, coach,
and minimum-games filters can be combined. The All Seasons table adds a Season
column so repeated team/Pokemon entries remain attributable to the correct year.
Kills per game is a sortable rate column. Summary cards identify the active
view's kill, differential, and kills-per-game leaders, and each Pokemon row can
expand into a game-by-game opponent, result, kill/death, and replay breakdown.

The Item Usage leaderboard lives at `/leaderboards/items`. It counts distinct
held items explicitly revealed for a Pokemon in one saved replay, supports
season and division filters, and summarizes the leading Pokemon and persistent
coaches for each item. Each item expands into a game-by-game source list with
the matchup, holder, reveal turn/event, match page, and replay link. Items
revealed only because the Pokemon received them through Trick or Switcheroo do
not count as that Pokemon's usage. Unrevealed starting items remain unknown.

Battle Record lives at `/battle-record` and is linked from the header beside
Leaderboards. It shows all-time coach scoreline records from completed
non-forfeit matches. Default sorting is descending games played, every column is
sortable, and the table supports a minimum-games filter.

The PBO Records section has Regular Season, Playoffs, and Overall scopes.
Overall recomputes each general record across regular-season and playoff matches
together; it is not a merge of the two separate top-three lists. The
playoff-specific consecutive-appearance category remains exclusive to the
Playoffs scope. Worst Differential appears in Regular Season and Overall but is
intentionally omitted from Playoffs.

Divisional Records provides the same three scopes for Infinity, Stargazer,
Sunset, Crystal, and Neon, using completed non-forfeit matches from Season 6
onward. Each division uses its official color. Divisional views intentionally
omit Most Championships, Highest Peak Elo, and Most Consecutive Seasons Played.
Record URLs preserve the tab, division, and scope so coach milestone titles can
link directly to the applicable record card set.

Move Usage covers completed non-forfeit matches from Season 9 onward. Each
Pokemon row has a lazy-loaded View Game Sources section with the matchup, coach,
per-game move counts, match page, and replay. Empty saved move maps remain in
the appearance count and are identified as having no recorded move commands.

Battle Record aggregates and coach milestone datasets use 60-second server
caches. Move-source rows load only when expanded and use both a 60-second data
cache and short edge caching. The supporting indexes are declared in the schema
and in `migrations/add-battle-record-performance-indexes.sql`.

Pokemon Battle Stats lives at `/pokemon/stats` and is linked from the
Leaderboards `More Stats` button. It provides Kills, Deaths, Damage Dealt,
Damage Taken, and HP Recovered leaderboards. Each category supports Total and
Per Game views where applicable, plus season, season-grouped division, and
minimum-games filters. Kill and death totals use all recorded Pokemon
appearances. Damage and recovery averages count only appearances with recorded
replay-derived damage data, preventing older rows without damage tracking from
diluting those averages.

Battle Record metrics:

- Average Differential Per Game: average match differential across all counted games.
- Average Win Difference: average positive differential in wins.
- Average Loss Difference: average negative differential in losses.
- Winning Percentage: wins divided by counted games.
- Close Game Win Percentage: win rate in games decided by 1 or 2.
- Big Win Percentage: 5-0 or 6-0 wins divided by counted games.
- Last 15: recent win/loss record and percentage across the coach's last 15 counted games.

Battle Record uses coach identity (`coaches.id`) for the row and maps historical
team rows through `season_coaches.id`. If a coach has no team logo available, it
falls back to the PBO logo.

Admins can manage display-only PBO record corrections from
`/admin/battle-records`. Overrides replace the displayed entries for one record
category and scope while the underlying automatic calculations continue to run.
Each override stores a correction reason, supports up to three ranked entries,
and can be disabled or deleted to restore the calculated result. Override writes
are recorded in the admin audit log.

The Elo tracker lives at `/elo-tracker` and can be opened with coach-focused query params from coach profile pages.

Relevant files:

- `src/app/leaderboards/page.tsx`
- `src/app/leaderboards/leaderboards-client.tsx`
- `src/app/leaderboards/comprehensive/page.tsx`
- `src/app/leaderboards/items/page.tsx`
- `src/app/leaderboards/items/item-usage-filters.tsx`
- `src/app/pokemon/stats/page.tsx`
- `src/app/pokemon/stats/pokemon-stats-client.tsx`
- `src/app/battle-record/page.tsx`
- `src/app/battle-record/battle-record-table.tsx`
- `src/app/battle-record/battle-record-tabs.tsx`
- `src/app/battle-record/pokemon-move-records.tsx`
- `src/app/api/battle-record/move-sources/route.ts`
- `src/lib/coach-milestones.ts`
- `src/app/admin/battle-records/page.tsx`
- `src/app/api/admin/battle-record-overrides/route.ts`
- `src/lib/battle-record-overrides.ts`
- `src/app/elo-tracker/page.tsx`
- `src/app/elo-tracker/elo-tracker-client.tsx`
- `src/lib/pokemon-leaderboard.ts`

## Experimental Stats Lab

Experimental Stats is an admin-toggle-protected replay-evidence lab at
`/experimental-stats`. Its shared filters scope season, division, coach,
Pokémon, move, item, week, result, stage, and forfeit coverage across the
selected module.

The landing page identifies the lab as a long-running work in progress. Coach
Profiles show official completed-match records, including enabled forfeits,
alongside separately labeled replay-backed metrics and coverage. Coach and Team
Stats also expose `season_coaches.replacedById` history: an incoming coach is
labeled as a mid-season replacement, a departing coach is labeled with their
successor, and personal statistics remain with the coach who played the match.
Replacement stints stay separate in experimental team rows; official standings
may roll predecessor results into the active franchise.

Use the report-wide search field to search all words across the active replay
scope, including Pokémon, coaches, teams, moves, items, replay URLs, weeks, and
review notes. Results refresh as you type and the shareable URL updates after a
brief pause, keeping chart-heavy reports responsive. Exact season, division,
stage, result, and forfeit filters remain available alongside the search. Week
ranges are normalized when a shared link contains reversed or out-of-range
values, so a malformed URL cannot silently create an impossible filter scope.
Pokémon Profiles separate global match usage
from roster-aware team usage; the latter uses team-match eligibility windows so
acquisitions, drops, trades, and mid-season replacements affect the denominator.

The current modules are:

The landing page presents them in five purpose-based groups: Team and league
performance (Coach Profiles, Team Stats, Leaderboards), Pokémon performance
(Pokémon Profiles, Signature Stats, Compare), Patterns and trends (Insights,
Rolling Trends, Visual Lab), Replay evidence (Replay Search, Move Outcomes,
Status Events, Item & Ability Events, Top Plays, Battle Visualizer), and
Specialized reports and reference (Rare Event Explorer and Metric Glossary). The
same group order is preserved when cards stack on mobile.

- Insights: momentum, pace, matchups, first-faint and comeback records, KO
  conversion, team damage share, item coverage, team cores, coach tendencies,
  and playoff-versus-regular-season comparisons.
- Pokémon Profiles: qualified replay usage, win rate, samples, weekly usage
  trends, common teammates, saved move/item evidence, and direct match links.
- Compare: side-by-side qualified Pokémon metrics with common-item evidence for
  each Pokémon. Favorable Events includes an inline definition and glossary
  link; missing event data remains unknown rather than zero.
- Rolling Trends: configurable three-, five-, or ten-game comparisons between
  the latest and preceding windows. Chart axis labels and metric names use
  high-contrast typography so the comparison remains readable at a glance.
- Leaderboards: preset Pokémon or coach rankings for damage, survival, K-D,
  playoff damage, comeback wins, unique moves, move usage, and KO differential,
  with totals/rates and CSV export. A qualification note explains the active
  minimum-appearance threshold and links to Replay Search for lower-volume
  appearances.
- Replay Search: evidence search by Pokémon, coach, or team with minimum
  damage, minimum Pokémon KOs, and survived-battle filters. Search scope
  defaults to Pokémon; each result is one Pokémon appearance in one replay,
  so team searches can return up to twelve rows per match.
- Move Outcomes: Season 5+ normalized replay counts for repeated same-move
  choices, explicit failures, moves without a named target,
  super-effective/resisted/immune outcomes, hit counts, Protect and Substitute
  outcomes, recoil, and drain. The report shows seasonal coverage and evidence;
  missing event streams remain unknown.
- Status Events: Season 5+ counts for paralysis and poison applications,
  confusion starts, sleep and freeze blocked turns, status cures, and distinct
  major statuses on one Pokémon in a match. These protocol counts are separate
  from the saved Favorable Events counter.
- Item & Ability Events: Season 5+ counts for explicit item use, Knock Off,
  item theft and exchanges, berry use, Focus Sash and Air Balloon removals,
  Leftovers recovery, ability announcements and activations, copied/swapped
  abilities, and Intimidate. A chart groups results by season or division;
  division comparisons use the selected season and configured division order.
  Abilities suppressed remains pending because the protocol does not identify
  every affected Pokémon. These counts do not change Favorable Events.
- Coach Profiles: official records stay separate from replay-derived evidence.
  The report includes a clearly labeled average recorded battle length, a
  compact tendencies summary (turns, switches, Tera, setup, item reveals, and
  most-used Pokémon), and a held-item distribution grouped by damage boosting,
  recovery/consumable, Choice, Mega Stone, utility, and unknown/unrevealed
  categories. Mega Stones inferred from a recorded Mega Evolution/team-roster
  check are labeled as
  inferred; conflicting item evidence remains a review flag.
- Battle Visualizer: a selected replay's saved HP timeline, faint timing, item
  reveals, event-density views, and an Open replay link. The Pokémon box score
  uses a color key for KOs, deaths, damage, healing, turns, and item evidence
  while keeping the text labels visible. Average battle length uses saved
  timeline or normalized event-turn evidence and shows its covered sample. It
  also includes an explicit switch-sequence network and field-condition timeline
  for saved switches, weather, terrain/room, screens, Tailwind, and hazards.
  Protocol Pattern Reports rank explicit failures in wins, simultaneous active
  conditions, Pokémon affected by a status, rare recorded events, and exact
  Pokémon/event-name frequencies.
- Signature Stats: opportunity-normalized damage, KO, healing, setup, and
  favorable-event rates with season-aware context and coverage. Favorable
  events are explicitly saved crits, misses, flinches, opponent-applied
  secondary effects (status or stat drops), and each logged blocked turn from
  sleep, freeze, or full paralysis, divided by recorded move uses. Expanded
  event coverage starts in Season 11 Week 6; Seasons 5–10 and Season 11 Weeks
  1–5 retain the legacy replay format.
- Team Stats: season/division-aware team offense, defense, damage efficiency,
  first-faint, and replay-control summaries. Switches and Tera uses are separate
  sortable columns, and every numeric report column can be sorted. Each row is
  one team side of the currently filtered matchup set, with values summarized
  across those matchups. Coach or team searches narrow the matchups first while
  keeping the opponent as a separate comparison row.
- Team Stats also includes Season 5 onward protocol reports for opening leads,
  lead matchups, first appearances, switch-ins, revealed teams, weather, terrain,
  hazards, screens, Tailwind, Trick Room, and field-condition duration. Each
  report shows its covered matches or event rows. These summaries are calculated
  from the normalized events currently saved for each match and refresh on page
  load, so correcting saved match events is reflected on the next load. Historical
  coverage depends on which normalized event rows exist; enabling a report does
  not backfill missing replay events.
- Top Plays: replay-linked HP swings, comeback deficits, latest faint turns,
  and longest active appearances. Pokémon-specific records show the saved
  sprite(s) before the relevant Pokémon names when sprite evidence is available.
- Visual Lab: filter-aware scatter plots, ranked bars, team charts, momentum,
  move usage, season/division heatmaps, replay coverage, and
  team-core networks.
- Metric Glossary: searchable definitions grouped by report area, with restrained
  category accents that make the sections easier to scan without coloring every
  metric row.

The Visual Lab does not currently include the retired Coach Style Radar. Move
usage is shown as a consistent-color, searchable vertical ranking with the top
15 moves shown by default and a Show all control. Team-core circles grow with
Pokémon team appearances; these visuals describe saved evidence rather than
strategic grades.

Visual Lab notes:

- Every panel receives the active shared filter scope. Chart tooltips and replay
  selectors expose source context such as season, division, week, team, coach,
  record, games, and field coverage where the aggregation supports it.
- Visual Lab filters use a deferred, memoized refresh path so filter controls
  stay responsive while expensive chart aggregations update.
- Entity filters select replays containing the selected coach, Pokémon, move,
  or item. Match-level panels then summarize all saved evidence in those
  qualifying replays; this is intentional and is called out in the team-panel
  descriptions.
- Minimum-game qualification affects profiles, rankings, signature charts, and
  coach comparisons; broad replay evidence panels retain lower-sample records.

Reports show sample size and field coverage. Profiles and rankings require at
least three qualifying games; replay evidence remains searchable below that
threshold. Missing saved fields are shown as unknown rather than treated as
zero. Available metrics have a defined report calculated from saved evidence
and show coverage; partial metrics use a narrower saved proxy. Available
protocol reports count explicit saved events and show coverage, while metrics
without a reliable event definition remain pending. Protocol event counts do
not alter the saved Favorable Events counter.

On phones, the module selector and report controls stack to the available
width. Dense tables keep their full columns inside an independent touch
scroll region with a swipe hint, while profile tabs can be swiped horizontally.
Buttons, links, and selectors provide a brief pressed-state response on touch
devices. Experimental Stats follows the site's active light or dark theme;
muted report text uses theme-aware colors so both modes remain readable.

The home page Upcoming Battles panel is full width, uses aligned team-logo
slots, labels playoff rounds clearly, and renders scheduled times in each
visitor's local timezone.

Relevant files:

- `src/app/experimental-stats/page.tsx`
- `src/app/experimental-stats/[module]/page.tsx`
- `src/app/experimental-stats/experimental-stats-client.tsx`
- `src/app/experimental-stats/experimental-insights.tsx`
- `src/lib/experimental-stats-data.ts`
- `src/lib/experimental-stats.ts`

## League Poll

When public poll visibility is enabled, the active league poll appears in the PBO home page Your League box and on coach profile pages. Admins edit it from the admin home page.

Expected behavior:

- Coach users can vote once per active poll.
- Results display only after the current coach has voted.
- Users who have not voted see the prompt and options without result bars.
- Spectators/logged-out users cannot vote.
- Any user can hide the poll locally.

Relevant files:

- `src/components/poll-card.tsx`
- `src/lib/polls.ts`
- `src/app/api/poll/route.ts`
- `src/app/api/admin/poll/route.ts`

## Pokemon And Coach Stats

Stats routes:

- `/pokemon/stats`
- `/pokemon/stats/fun-facts`
- `/pokemon/[id]`
- `/coaches/stats`
- `/coaches/[id]/pokemon-stats`

Current expectations:

- Pokemon Battle Stats selects the database-marked current season on initial
  load. All Seasons remains available, and is the fallback when no season is
  marked current.
- Pokemon detail pages show a clickable all-time ranking box beside K/D when the ranking is available.
- Season 11 Pokemon fun facts are tied to Season 11 and credit contributing coaches where the stat supports it.
- Season 11 coach fun facts are tied to Season 11.
- Pokemon and coach fun facts should be mobile optimized and use larger readable text.
- Coach fun facts should not include The Finisher.
- Ride or Die should show the top 25 inside its section without forcing the page to grow.

Relevant files:

- `src/app/pokemon/[id]/page.tsx`
- `src/app/pokemon/stats/page.tsx`
- `src/app/pokemon/stats/pokemon-stats-client.tsx`
- `src/app/pokemon/stats/fun-facts/page.tsx`
- `src/app/coaches/stats/page.tsx`
- `src/app/coaches/[id]/pokemon-stats/page.tsx`

## Power Rankings

Power rankings live at `/power-rankings` with a slideshow mode at `/power-rankings/slideshow`.

All public seasons use the shared standings calculation so replacement coaches
and standings tiebreakers are handled consistently. Slideshow schedules display
full opponent team names rather than team abbreviations.

Ranking rows also show movement from the standings before the latest completed
week, differential, recent form, current streak, coach Elo, and the latest
opponent, result, and score.

Relevant files:

- `src/app/power-rankings/page.tsx`
- `src/app/power-rankings/power-rankings-client.tsx`
- `src/app/power-rankings/slideshow/page.tsx`
- `src/app/power-rankings/slideshow/slideshow-client.tsx`

## Broadcast Overlay

Broadcast tools live at `/broadcast`, `/broadcast/overlay`, and `/broadcast/overlay2`.

The overlay uses match data and Showdown battle rendering code for OBS/stream views. Search results include broadcast/overlay results for related queries.

Current overlay expectations:

- Both overlay versions should recognize the Season 11 Champions NatDex Draft
  battle format through the shared battle/replay data flow.
- Roster Pokemon should match battle state by direct normalized name, species,
  visible battle form, and compact Pokemon id so updated PokeAPI forms and Mega
  forms are recognized.
- Hyphenated Showdown sprite ids should be preserved where the sprite endpoint
  expects them.
- Both server-rendered overlay routes must load the shared custom Pokemon alias
  and collapse maps, attach alias-aware lookup keys to roster entries, and pass
  the serialized maps into the live Showdown client.
- Division accents come from `getDivisionColor()`, including Infinity color
  `#E2A3C7`.

Relevant files:

- `src/app/broadcast/page.tsx`
- `src/app/broadcast/overlay/page.tsx`
- `src/app/broadcast/overlay/overlay-client.tsx`
- `src/app/broadcast/overlay2/page.tsx`
- `src/app/broadcast/overlay2/overlay2-client.tsx`
- `src/app/api/broadcast/[matchId]/route.ts`
- `src/app/api/broadcast/matches/route.ts`
- `src/lib/damage-calc.ts`

## Search And Utility Routes

Public utility APIs include:

- `/api/search`
- `/api/export`
- `/api/health`
- `/api/showdown-auth`

Search respects public visibility rules such as the Infinity Division release gate.
