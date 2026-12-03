-- Deletes a user's wallet record whenever their auth row is deleted.
DROP TRIGGER IF EXISTS auth_delete_wallet_trg ON public.auth;

CREATE TRIGGER auth_delete_wallet_trg
BEFORE DELETE ON public.auth FOR EACH ROW
EXECUTE FUNCTION public.trgfn_auth_delete_wallet ();
