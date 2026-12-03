-- Deletes the user's wallet row before their auth account row is removed.
CREATE OR REPLACE FUNCTION public.trgfn_auth_delete_wallet () RETURNS trigger LANGUAGE plpgsql VOLATILE
SET
    search_path = public,
    pg_temp AS $$
BEGIN
    DELETE FROM public.wallet
    WHERE auth_id = OLD.id;

    RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.trgfn_auth_delete_wallet ()
FROM
    PUBLIC;

