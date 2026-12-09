# Feature Map

This page maps major app features to their files.

Parent index: [[Home|PBO Site Wiki]]

See also:

- [[Project Overview]]
- [[Codebase Layout]]
- [[Glossary]]

## Framework

- Next.js app routes: `src/app`
- Shared components: `src/components`
- Database client: `src/lib/db.ts`
- Schema: `src/lib/schema.ts`
- Global styles: `src/app/globals.css`
- Navigation: `src/components/navigation.tsx`

## Public Pages

- Home: `src/app/page.tsx`
- Seasons: `src/app/seasons` (a season shows ENDED when each division has a
  completed round-3 Finals match; `isCurrent` remains the default season marker)
- Season leaderboards use a neutral rankings label so completed seasons do not
  appear to require currently active players.
- Division page: `src/app/seasons/[id]/divisions/[divId]/page.tsx`
- Match details: `src/app/matches/[id]/page.tsx`
- Coaches: `src/app/coaches` (optional per-coach YouTube playlist preview; admin assignment is managed from `src/app/admin/coaches/page.tsx`)
- Battle Record: `src/app/battle-record` (Coach Records, PBO Records,
  Season 6+ Divisional Records, Move Usage with lazy game sources, and direct
  query links that preserve record scope/division; available from the PBO Stats
  menu)
- PBO Stats: `src/app/leaderboards`
- Item Usage: `src/app/leaderboards/items` (Season 5+ replay-revealed item,
  Pokemon, and persistent-coach aggregates)
- Free Agency: `src/app/draft-planner`
- Matchup Prep: `src/app/matchup-prep` (available from the Game Prep menu)
- Regulation M-D season data: `src/data/regulation-md-changes.json` and
  `src/lib/regulation-md-data.ts`; National Dex Season 12+ moveset overlays are
  shared through `src/lib/season-pokemon-moves.ts` by Matchup Prep and draft
  planning, with updated move stats on move details.
- Pick-ems: `src/app/pick-ems`
- Playoff Hub: `src/app/playoffs` (season-filtered playoff-only KOs, team
  differential, fantasy-formula MVP, usage, champions, promotions, and links
  to historical brackets)
- Speed Tours: `src/app/speed-tours` (admin-toggleable off-season events with
  coach self-registration, filtered eight-round drafting, searchable
  price-sorted boards, combined Poison Pill/secondary phases, isolated team
  budgets, automatic lobby/round updates, Poison Pill result summaries, and
  past event brackets)
- Full-bracket pick-ems: `src/components/playoff-bracket-picks.tsx` and
  `src/app/api/playoff-bracket-picks/route.ts` (persisted separately from
  weekly reward pick-ems and locked when quarterfinals begin)
- Fantasy: `src/app/fantasy`
- Power rankings: `src/app/power-rankings`
- Broadcast overlay: `src/app/broadcast`
- Multi-Cast overlay: `src/app/broadcast/multi-cast`
- Replay Analyzer: `src/app/analyzer`
- Coach YouTube playlists: `src/lib/youtube-playlists.ts` and `src/components/youtube-playlist-browser.tsx` (server-cached Data API video lists when configured, native YouTube embed fallback otherwise)
- Blog: `src/app/blog`
- Coach and Pokémon comparison: `src/app/compare` (two to four entries,
  season/division/phase filters, pairwise head-to-head records, and shareable
  URL state)
- Experimental Stats lab: `src/app/experimental-stats` (replay-evidence
  profiles, momentum, matchup records, KO conversion, damage share, coach and
  item tendencies, team cores, replay pace, playoff comparisons, replay
  comparison, configurable leaderboards, rolling windows, replay search,
  move-outcome, status-event, item/ability-event, switch-network, and
  field-condition reports, protocol-pattern reports, event-density
  visualizations, rare-event records, confidence labels, saved browser reports,
  CSV exports, and the coverage glossary; advanced profile
  metrics expose covered-sample qualification and direct glossary links, Top
  Plays supports expandable one-record-per-match rankings with links to saved
  Battle Visualizer turns, Compare exposes global and roster-eligible team
  usage, and the Battle Visualizer includes replay-backed win probability,
  WPA/key-play highlights, expected-versus-recorded outcomes, clutch/comeback
  context, and a searchable play-by-play center; glossary search covers both
  metrics and visuals; always available in public routes and PBO Stats navigation)
- Normalized replay events: `src/lib/replay-events.ts`,
  `src/lib/battle-event-storage.ts`, `migrations/add-battle-events.sql`, and
  `scripts/backfill-battle-events.ts`; preserves every Showdown protocol line
  with turn/sequence, structured actor/target fields, raw source, and metadata.
- Elo tracker: `src/app/elo-tracker`
- Pokemon stats: `src/app/pokemon/stats` (kills, deaths, damage dealt, damage
  taken, and HP recovered with season/division/minimum-games filters)
- Pokemon combinations: `src/app/pokemon/combinations`

## Current UI And Performance Notes

- Experimental Stats uses a single report selector, clear filter controls, and
  larger type and table spacing to keep the report pages readable. Legacy
  `experimental_stats_enabled` database values no longer hide the public area.
- Leaderboard logos and sprites use dimensioned `next/image` components;
  offscreen coach-profile and Matchup Prep images load lazily.
- The coach-profile and Pick-Ems store controls say “Shop” and are scaled up
  slightly while keeping their existing modal behavior.
- Coach directory record filters reuse memoized team/match indexes. Its server
  loader excludes games without winners and derives the latest season from the
  existing sorted season list. The season archive groups team counts in SQL.
  Run `node scripts/check-directory-optimization.mjs <local-db-path>` for a
  read-only before/after comparison of archive counts and coach records.

- Weekly navigation uses `src/components/league-context.tsx` and `src/lib/league-context.ts`. Division schedules, prep, comparisons, and item stats preserve season/division/week/team context in links; `teamId` means `season_coaches.id`. Explicit destination filters take precedence. Item stats accepts `seasonId` separately from its legacy season-number `season` parameter.
- Your Week links directly to the next matchup, displays local scheduled time, and reads missing picks through `src/lib/home-pick-ems.ts`. The homepage and pick-em selector share week-unlock rules in `src/lib/pick-em-availability.ts`; no reward or settlement logic changes.
- The homepage battle log limits its combined regular/playoff query to eight rows in `src/lib/home-recent-battles.ts`. It sorts before limiting, including recently recorded early-week results. Trainer type reads are restricted to displayed coaches and showcase purchases.
- Stats discovery provides task-based links for scouting, comparisons, league records, and item trends. Schedule actions use 44px minimum touch targets.
- Replay Analyzer validates public Showdown URLs in the browser, shows explicit loading/error states, supports shareable `?replay=` links, copy/download actions, mobile section jump links, and a summary/timeline/events flow. The scrape route limits URL/response size and aborts upstream fetches after 15 seconds; it does not persist replay data.

- Division selectors use season-grouped options (`<optgroup>`): season headings contain their divisions across public, admin, broadcast, matchup, coach, and Free Agency flows.
- Game Prep is a dropdown-only navigation group containing Matchup Prep, Free
  Agency, and Replay Analyzer.
- PBO Stats is a dropdown-only navigation group containing Leaderboards,
  Comprehensive Leaderboard, Battle Record, Move Usage, and Item Usage.
- Leaderboards also links directly to Coach Records and PBO Records.
- The Leaderboards `More Stats` control is a button linking to Pokemon Battle
  Stats.
- Coach profiles keep overall stats visible and provide collapsed Regular
  Season and Playoffs record breakdowns. Revealed Item Tendencies is also
  collapsed by default.
- Item Usage has immediate season and season-grouped division filters. Counts
  represent distinct replay-observed Pokemon/item appearances, not repeated
  activations or unrevealed starting items.
- Root Open Graph and Twitter metadata use `public/pbo-social-banner.png`.
- Fantasy About visibility is persisted by the Fantasy page client and can be hidden per browser. Fantasy itself is always publicly available.
- Blog and Fantasy no longer have admin hide toggles or route/API availability gates.
- Image delivery uses AVIF/WebP where supported, with high-traffic sprites migrated to `next/image`.
- Official CLS, FCP, INP, LCP, and TTFB Web Vitals are collected by
  `src/components/performance-monitor.tsx`, sent to the existing Google
  Analytics property, and retained in a bounded in-process summary through
  `src/app/api/performance/route.ts` and the health endpoint.
- Query diagnostics aggregate slow-query fingerprints in `src/lib/db.ts`.
- Additional read indexes are declared in `src/lib/schema.ts` and documented in `migrations/add-query-performance-indexes.sql`.
- Battle Record, divisional records, Move Usage aggregates, move-source rows,
  and coach milestone datasets use 60-second caches. Battle Record query indexes
  are documented in `migrations/add-battle-record-performance-indexes.sql`.

Feature notes:

- [[Broadcast Overlay]]
- [[Draft Planner]]
- [[Fantasy]]
- [[Store And Cosmetics]]
- [[Blog]]
- [[Public Tools And Stats]]

## Admin

- Admin home: `src/app/admin/page.tsx`
- Admin layout/auth: `src/app/admin/layout.tsx`
- Seasons: `src/app/admin/seasons/page.tsx`
- Coaches: `src/app/admin/coaches/page.tsx`
- Rosters: `src/app/admin/rosters/page.tsx`
- Matches: `src/app/admin/matches/page.tsx`
- Transactions: `src/app/admin/transactions/page.tsx`
- Sheets: `src/app/admin/sheets/page.tsx`
- Users: `src/app/admin/users`
- Discord config: `src/app/admin/discord`
- Pick-ems admin: `src/app/admin/pick-ems`
- Speed Tours admin: `src/app/admin/speed-tours` (event creation, participant
  removal, phase/round/end controls, ended-event deletion, round criteria, and
  single/double-elimination/round-robin bracket results)
- Engagement admin: `src/app/admin/engagement`
- Admin audit log: `src/app/admin/audit-log`
- Admin changelog editor: `src/app/admin/changelog`
- Public changelog page: `src/app/changelog`
- League poll editor: `src/components/admin/poll-admin-card.tsx` on `src/app/admin/page.tsx`
- League poll visibility controls: `src/components/admin/poll-controls-card.tsx` on `src/app/admin/page.tsx`

Admin notes:

- [[Admin And Engagement]]
- Match Management combines schedule upload, result entry, playoff controls,
  pending/status filters, and a sticky sequential Review Queue in
  `src/app/admin/matches/page.tsx`. Its automatic Pokemon Data Review queue
  flags completed non-forfeit matches where either team has other than six
  recorded Pokemon. This is a derived warning; it does not change results,
  `needsReview`, or review notes. Its admin API supports atomic bulk schedule
  creation and required notes for manually flagged results.
- PBO Coin payouts live in `src/app/admin/pick-ems/page.tsx`; the payout API
  supports one-to-100 recipients, current-coach/current-admin bulk selection,
  20-to-1,000 coin validation, and authenticated audit attribution.
- Admin mutation routes enforce moderator authorization in the route handler,
  including seasons, coaches, rosters, transactions, Pokemon, matches,
  playoffs, Elo, divisions, Discord, Twitch badges, GOTW, and payouts.
- Public match and league API responses select only needed coach/user fields,
  excluding credential hashes. Pick-em writes derive identity from the signed-in
  session and validate participant ownership, season, and match teams;
  `/api/matches` applies public season/division visibility and filters in SQL.
- Admin transaction counts use one batched request per season/division context;
  stale request protection, visible errors, response checks, and optimized
  image delivery keep the admin pages responsive and recoverable.

## API Routes

- Matches: `src/app/api/matches/route.ts`
- Replay scrape: `src/app/api/replay-scrape/route.ts`
- Seasons: `src/app/api/seasons/route.ts`
- Divisions: `src/app/api/divisions`
- Rosters: `src/app/api/rosters/route.ts`
- Transactions: `src/app/api/transactions/route.ts`
- Standings: `src/app/api/standings/route.ts`
- Elo: `src/app/api/elo/route.ts`
- Auth: `src/app/api/auth`
- Store: `src/app/api/store`
- Betting: `src/app/api/bets`, `src/app/api/kill-bets`, `src/app/api/death-bets`
- Pick-ems: `src/app/api/pick-ems`
- Fantasy entries: `src/app/api/fantasy-entry`
- Blog: `src/app/api/blog`, `src/app/api/blog/comments`
- League poll: `src/app/api/poll`, `src/app/api/admin/poll`
- Preferences: `src/app/api/preferences`
- Search/export/health: `src/app/api/search`, `src/app/api/export`, `src/app/api/health`
- Broadcast: `src/app/api/broadcast`
- Speed Tours: `src/app/api/speed-tours/route.ts` and
  `src/app/api/admin/speed-tours/route.ts`
- Wiglett: `src/app/api/integrations/wiglett`

## Core Services

- Elo formula: `src/lib/elo.ts`
- Elo processing/recalc: `src/lib/elo-service.ts`, `src/lib/recalculate-elo.ts`
- Standings sort: `src/lib/standings-sort.ts`
- Transactions: `src/lib/transaction-service.ts`
- Time-synced rosters: `src/lib/roster-utils.ts`
- Betting: `src/lib/betting.ts`
- Kill betting: `src/lib/kill-betting.ts`
- Death betting: `src/lib/death-betting.ts`
- Bet re-resolution: `src/lib/bet-resolution.ts`
- Pick-em rewards: `src/lib/pick-em-rewards.ts`
- Sheets sync: `src/lib/sheets-sync-all.ts`
- Wiglett integration: `src/lib/wiglett-integration.ts`
- Pokemon name normalization: `src/lib/pokemon-name-utils.ts`
- Damage calc helpers: `src/lib/damage-calc.ts`
- Session/auth helpers: `src/lib/session.ts`, `src/lib/auth.ts`
- League poll service: `src/lib/polls.ts`
- Speed Tours service: `src/lib/speed-tours.ts` (criteria, timers, concurrent
  submission locking, self-registration, duplicate/combined-secondary/fallback
  resolution, host controls, isolated budgets, and bracket progression)

## Discord Bot

- Bot entry: `src/bot/index.ts`
- Write commands: `/draft`, `/match`, `/schedule`
- Read commands: `/team`, `/player`, `/items`, `/matchup`, `/standings`, `/help`
- Commands: `src/bot/commands`
- Handlers: `src/bot/handlers`
- Match service: `src/bot/services/match-service.ts`
- Read-query service: `src/bot/services/read-service.ts`
- Discord preferences/audit: `src/bot/services/discord-user-preferences.ts`, `src/bot/services/discord-audit.ts`
- Timezone conversion: `src/bot/utils/timezone.ts`
- Admin restart/status endpoint: `src/app/api/admin/discord-bot/restart`
- Stats service: `src/bot/services/stats-service.ts`
- Build script: `scripts/build-bot.js`
- Milestone delivery excludes the retired `survival_streak` milestone type;
  historical event rows are preserved.

## Data Import And Maintenance Scripts

Scripts live in `scripts` and season seed logic lives mostly in `src/lib`.

Examples:

- Pokemon fetch/import: `scripts/fetch-pokemon.ts`, `scripts/seed-pokemon.ts`, `scripts/fetch-pokemon-moves.ts`
- Historical season imports: `scripts/archive/historical-seasons`
- Data repair: `scripts/fix-*`, `scripts/compare-*`, `scripts/analyze-*`
- Elo: `src/lib/recalculate-elo.ts`

Treat scripts as operational tools. Many assume local files, local DB state, and season-specific formats.
