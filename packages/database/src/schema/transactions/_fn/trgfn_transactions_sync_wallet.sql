-- Keeps per-kind totals and locked_balance in public.wallet synchronized with public.transactions CRUD.
CREATE OR REPLACE FUNCTION public.trgfn_transactions_sync_wallet () RETURNS trigger LANGUAGE plpgsql VOLATILE
SET
    search_path = public,
    pg_temp AS $$
DECLARE
    v_old_deposit bigint := 0;
    v_old_withdrawal bigint := 0;
    v_old_bet bigint := 0;
    v_old_bet_win bigint := 0;
    v_old_bet_refund bigint := 0;
    v_old_settlement_add bigint := 0;
    v_old_settlement_subtract bigint := 0;
    v_old_bonus bigint := 0;
    v_old_locked_balance bigint := 0;
    v_new_deposit bigint := 0;
    v_new_withdrawal bigint := 0;
    v_new_bet bigint := 0;
    v_new_bet_win bigint := 0;
    v_new_bet_refund bigint := 0;
    v_new_settlement_add bigint := 0;
    v_new_settlement_subtract bigint := 0;
    v_new_bonus bigint := 0;
    v_new_locked_balance bigint := 0;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        IF OLD.status = 'success' THEN
            CASE OLD.kind
                WHEN 'deposit' THEN v_old_deposit := OLD.amount;
                WHEN 'withdrawal' THEN v_old_withdrawal := OLD.amount;
                WHEN 'bet' THEN v_old_bet := OLD.amount;
                WHEN 'bet_win' THEN v_old_bet_win := OLD.amount;
                WHEN 'bet_refund' THEN v_old_bet_refund := OLD.amount;
                WHEN 'settlement_add' THEN v_old_settlement_add := OLD.amount;
                WHEN 'settlement_subtract' THEN v_old_settlement_subtract := OLD.amount;
                WHEN 'bonus' THEN v_old_bonus := OLD.amount;
            END CASE;
        ELSIF OLD.kind = 'withdrawal' AND OLD.status = 'pending' THEN
            v_old_locked_balance := OLD.amount;
        END IF;
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        IF NEW.status = 'success' THEN
            CASE NEW.kind
                WHEN 'deposit' THEN v_new_deposit := NEW.amount;
                WHEN 'withdrawal' THEN v_new_withdrawal := NEW.amount;
                WHEN 'bet' THEN v_new_bet := NEW.amount;
                WHEN 'bet_win' THEN v_new_bet_win := NEW.amount;
                WHEN 'bet_refund' THEN v_new_bet_refund := NEW.amount;
                WHEN 'settlement_add' THEN v_new_settlement_add := NEW.amount;
                WHEN 'settlement_subtract' THEN v_new_settlement_subtract := NEW.amount;
                WHEN 'bonus' THEN v_new_bonus := NEW.amount;
            END CASE;
        ELSIF NEW.kind = 'withdrawal' AND NEW.status = 'pending' THEN
            v_new_locked_balance := NEW.amount;
        END IF;
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF v_new_deposit <> 0
            OR v_new_withdrawal <> 0
            OR v_new_bet <> 0
            OR v_new_bet_win <> 0
            OR v_new_bet_refund <> 0
            OR v_new_settlement_add <> 0
            OR v_new_settlement_subtract <> 0
            OR v_new_bonus <> 0
            OR v_new_locked_balance <> 0 THEN
            INSERT INTO public.wallet (auth_id)
            VALUES (NEW.auth_id)
            ON CONFLICT (auth_id) DO NOTHING;

            UPDATE public.wallet
            SET
                deposit = deposit + v_new_deposit,
                withdrawal = withdrawal + v_new_withdrawal,
                bet = bet + v_new_bet,
                bet_win = bet_win + v_new_bet_win,
                bet_refund = bet_refund + v_new_bet_refund,
                settlement_add = settlement_add + v_new_settlement_add,
                settlement_subtract = settlement_subtract + v_new_settlement_subtract,
                bonus = bonus + v_new_bonus,
                locked_balance = locked_balance + v_new_locked_balance,
                updated_at = now()
            WHERE auth_id = NEW.auth_id;
        END IF;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        IF v_old_deposit <> 0
            OR v_old_withdrawal <> 0
            OR v_old_bet <> 0
            OR v_old_bet_win <> 0
            OR v_old_bet_refund <> 0
            OR v_old_settlement_add <> 0
            OR v_old_settlement_subtract <> 0
            OR v_old_bonus <> 0
            OR v_old_locked_balance <> 0 THEN
            UPDATE public.wallet
            SET
                deposit = GREATEST(0, deposit - v_old_deposit),
                withdrawal = GREATEST(0, withdrawal - v_old_withdrawal),
                bet = GREATEST(0, bet - v_old_bet),
                bet_win = GREATEST(0, bet_win - v_old_bet_win),
                bet_refund = GREATEST(0, bet_refund - v_old_bet_refund),
                settlement_add = GREATEST(0, settlement_add - v_old_settlement_add),
                settlement_subtract = GREATEST(0, settlement_subtract - v_old_settlement_subtract),
                bonus = GREATEST(0, bonus - v_old_bonus),
                locked_balance = GREATEST(0, locked_balance - v_old_locked_balance),
                updated_at = now()
            WHERE auth_id = OLD.auth_id;
        END IF;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.auth_id <> NEW.auth_id THEN
            IF v_old_deposit <> 0
                OR v_old_withdrawal <> 0
                OR v_old_bet <> 0
                OR v_old_bet_win <> 0
                OR v_old_bet_refund <> 0
                OR v_old_settlement_add <> 0
                OR v_old_settlement_subtract <> 0
                OR v_old_bonus <> 0
                OR v_old_locked_balance <> 0 THEN
                UPDATE public.wallet
                SET
                    deposit = GREATEST(0, deposit - v_old_deposit),
                    withdrawal = GREATEST(0, withdrawal - v_old_withdrawal),
                    bet = GREATEST(0, bet - v_old_bet),
                    bet_win = GREATEST(0, bet_win - v_old_bet_win),
                    bet_refund = GREATEST(0, bet_refund - v_old_bet_refund),
                    settlement_add = GREATEST(0, settlement_add - v_old_settlement_add),
                    settlement_subtract = GREATEST(0, settlement_subtract - v_old_settlement_subtract),
                    bonus = GREATEST(0, bonus - v_old_bonus),
                    locked_balance = GREATEST(0, locked_balance - v_old_locked_balance),
                    updated_at = now()
                WHERE auth_id = OLD.auth_id;
            END IF;

            IF v_new_deposit <> 0
                OR v_new_withdrawal <> 0
                OR v_new_bet <> 0
                OR v_new_bet_win <> 0
                OR v_new_bet_refund <> 0
                OR v_new_settlement_add <> 0
                OR v_new_settlement_subtract <> 0
                OR v_new_bonus <> 0
                OR v_new_locked_balance <> 0 THEN
                INSERT INTO public.wallet (auth_id)
                VALUES (NEW.auth_id)
                ON CONFLICT (auth_id) DO NOTHING;

                UPDATE public.wallet
                SET
                    deposit = deposit + v_new_deposit,
                    withdrawal = withdrawal + v_new_withdrawal,
                    bet = bet + v_new_bet,
                    bet_win = bet_win + v_new_bet_win,
                    bet_refund = bet_refund + v_new_bet_refund,
                    settlement_add = settlement_add + v_new_settlement_add,
                    settlement_subtract = settlement_subtract + v_new_settlement_subtract,
                    bonus = bonus + v_new_bonus,
                    locked_balance = locked_balance + v_new_locked_balance,
                    updated_at = now()
                WHERE auth_id = NEW.auth_id;
            END IF;
        ELSIF v_new_deposit <> v_old_deposit
            OR v_new_withdrawal <> v_old_withdrawal
            OR v_new_bet <> v_old_bet
            OR v_new_bet_win <> v_old_bet_win
            OR v_new_bet_refund <> v_old_bet_refund
            OR v_new_settlement_add <> v_old_settlement_add
            OR v_new_settlement_subtract <> v_old_settlement_subtract
            OR v_new_bonus <> v_old_bonus
            OR v_new_locked_balance <> v_old_locked_balance THEN
            INSERT INTO public.wallet (auth_id)
            VALUES (NEW.auth_id)
            ON CONFLICT (auth_id) DO NOTHING;

            UPDATE public.wallet
            SET
                deposit = GREATEST(0, deposit + (v_new_deposit - v_old_deposit)),
                withdrawal = GREATEST(0, withdrawal + (v_new_withdrawal - v_old_withdrawal)),
                bet = GREATEST(0, bet + (v_new_bet - v_old_bet)),
                bet_win = GREATEST(0, bet_win + (v_new_bet_win - v_old_bet_win)),
                bet_refund = GREATEST(0, bet_refund + (v_new_bet_refund - v_old_bet_refund)),
                settlement_add = GREATEST(0, settlement_add + (v_new_settlement_add - v_old_settlement_add)),
                settlement_subtract = GREATEST(0, settlement_subtract + (v_new_settlement_subtract - v_old_settlement_subtract)),
                bonus = GREATEST(0, bonus + (v_new_bonus - v_old_bonus)),
                locked_balance = GREATEST(0, locked_balance + (v_new_locked_balance - v_old_locked_balance)),
                updated_at = now()
            WHERE auth_id = NEW.auth_id;
        END IF;
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.trgfn_transactions_sync_wallet ()
FROM
    PUBLIC;
