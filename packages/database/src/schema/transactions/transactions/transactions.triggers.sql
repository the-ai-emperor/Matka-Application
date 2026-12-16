-- Synchronizes per-kind totals and locked_balance in public.wallet whenever public.transactions changes.
DROP TRIGGER IF EXISTS transactions_sync_wallet_trg ON public.transactions;

CREATE TRIGGER transactions_sync_wallet_trg
AFTER INSERT OR UPDATE OR DELETE ON public.transactions FOR EACH ROW
EXECUTE FUNCTION public.trgfn_transactions_sync_wallet ();
