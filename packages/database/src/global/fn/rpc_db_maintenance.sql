-- Runs scheduled database maintenance tasks, starting with purging expired OTP rows.
CREATE OR REPLACE FUNCTION public.rpc_db_maintenance () RETURNS TABLE (deleted_expired_otps bigint) LANGUAGE plpgsql VOLATILE
SET
    search_path = public,
    pg_temp AS $$
DECLARE
    v_deleted_otps bigint := 0;
BEGIN
    DELETE FROM public.auth_otps
    WHERE expires_at <= now();

    GET DIAGNOSTICS v_deleted_otps = ROW_COUNT;

    RETURN QUERY SELECT v_deleted_otps;
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_db_maintenance ()
FROM
    PUBLIC;
