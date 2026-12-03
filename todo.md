# TODO

- [ ] **Daily DB maintenance cron job**: Schedule a daily cron job (at a fixed interval) to run `SELECT * FROM public.rpc_db_maintenance();` (via `pg_cron` or an authenticated `/api/cron/db-maintenance` route guarded by `CRON_SECRET`) to clean up expired rows in `public.auth_otps` and future maintenance tasks.
- [ ] **Real OTP SMS/WhatsApp delivery**: Replace the temporary `console.log` in `@repo/auth/server` (`dispatchOtp`) with the actual SMS/WhatsApp provider integration.
- [ ] **WhatsApp support number**: Replace the placeholder `https://wa.me/123` in `packages/config/src/utils/site.ts` (`siteConfig.links.whatsapp`) with the actual WhatsApp support phone number.
- [ ] **User Details Overview metrics**: Replace the `"-"` placeholders in `/admin/user/[id]` Overview tab (`Total Balance`, `Withdrawable`, `Total Income`, `Total Winnings`, `Total Outgo`, `Total Bids`, `Total Staked`, `Total Won`, `Net P&L`) once wallet/transactions and bids modules are built.
- [ ] **User Details Bids & Payments tabs**: Implement the user bids list inside the `Bids` tab and the user transactions/payments list inside the `Payments` tab on `/admin/user/[id]` once those modules are built.
- [ ] **Public app settings consumer (`(app)`)**: Wire `getPublicSettings` from `@repo/settings/server` into `(app)` pages/notices (maintenance mode, announcement banner, deposit/withdrawal limits, support links, live players count) once those routes are ported.
- [ ] **Referral activity progression & bonus triggers**: Update referral status (`registered` -> `active` on first bet, `success` + award `referral`/`referred` bonuses on first approved deposit) once `transactions` and `bonuses` modules are ported.
- [ ] **User-facing referral pages (`(app)`)**: Port `/profile/referrals` and `/more/referrals` once `(app)` referral sub-routes are ready.
- [ ] **Sync lockfile for `@repo/markets`**: Run `pnpm install` in your terminal to update `pnpm-lock.yaml` for `@repo/markets`.
- [x] **Push/migrate `market_bets` schema to PostgreSQL**: Applied `drizzle/20261203131741_init_market_bets/migration.sql` (`winning_status` enum & `market_bets` table) to local PostgreSQL.
- [ ] **Wire `results` module into `market_bets` & `/admin/bids`**: Link `market_bets.result_id` to `results`, display Result link & Result Time in `AdminBidsTable` and `AdminBidDetailView`, and enforce declared open/close result cutoffs inside `placeMarketBets` once result declaration is ported.
- [ ] **Wire `resultsMap` into `/admin/markets` status computation**: Pass today's market results into `MarketsView` / `computeMarketStatus` so `Opened` / `Closed` statuses reflect declared open/close results once the `results` module is ported.
- [x] **Market Bets & `/admin/bids` + `/bids` + `/market` bet placement**: Ported `market_bets` table, server-side atomic bet placement + wallet deduction + transactions ledger, user `/bids` history, and `/admin/bids` overview & ledger.
- [x] **Markets & Game Rates schema push**: `game_type` enum, `markets`, `market_holidays`, and `game_rates` tables pushed to PostgreSQL.
- [x] **Database migration & SQL apply**: Tables (`auth`, `auth_otps`, `app_settings`, `user_referral_codes`, `referrals`) and `public.rpc_db_maintenance()` applied to PostgreSQL.
