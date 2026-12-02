# TODO

- [ ] **Daily DB maintenance cron job**: Schedule a daily cron job (at a fixed interval) to run `SELECT * FROM public.rpc_db_maintenance();` (via `pg_cron` or an authenticated `/api/cron/db-maintenance` route guarded by `CRON_SECRET`) to clean up expired rows in `public.auth_otps` and future maintenance tasks.
- [ ] **Real OTP SMS/WhatsApp delivery**: Replace the temporary `console.log` in `@repo/auth/server` (`dispatchOtp`) with the actual SMS/WhatsApp provider integration.
- [ ] **WhatsApp support number**: Replace the placeholder `https://wa.me/123` in `packages/config/src/utils/site.ts` (`siteConfig.links.whatsapp`) with the actual WhatsApp support phone number.
- [x] **Database migration & SQL apply**: Tables (`auth`, `auth_otps`) and `public.rpc_db_maintenance()` applied to PostgreSQL.
