-- Numination initial schema
-- Source: Supabase project whxqciwphwgzcshejpty (ca-central-1, PostgreSQL 17.6)
-- Captured: 2026-12-02 UTC
-- Read-only capture. No remote objects were modified.

create schema if not exists "extensions";
create schema if not exists "pgmq";

create extension if not exists "pgcrypto" with schema "extensions";
create extension if not exists "pg_trgm" with schema "extensions";
create extension if not exists "vector" with schema "extensions";
create extension if not exists "pgmq" with schema "pgmq";




SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE SCHEMA IF NOT EXISTS "private";


ALTER SCHEMA "private" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."education_is_active_member"("p_classroom_id" "uuid", "p_user_id" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
  select private.education_is_pro(p_user_id) and exists (
    select 1
    from public.education_classroom_members m
    where m.classroom_id = p_classroom_id
      and m.student_id = p_user_id
      and m.status = 'active'
  );
$$;


ALTER FUNCTION "private"."education_is_active_member"("p_classroom_id" "uuid", "p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."education_is_age_eligible"("p_user_id" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
  select p_user_id is not null and exists (
    select 1
    from public.profiles p
    where p.id = p_user_id
      and p."ageVerifiedAt" is not null
      and p."ageBannedAt" is null
  );
$$;


ALTER FUNCTION "private"."education_is_age_eligible"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."education_is_classroom_teacher"("p_classroom_id" "uuid", "p_user_id" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
  select private.education_is_pro(p_user_id) and exists (
    select 1
    from public.education_classrooms c
    where c.id = p_classroom_id
      and c.teacher_id = p_user_id
  );
$$;


ALTER FUNCTION "private"."education_is_classroom_teacher"("p_classroom_id" "uuid", "p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."education_is_pro"("p_user_id" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
  select p_user_id is not null and (
    exists (
      select 1
      from public.profiles p
      where p.id = p_user_id
        and p."ageVerifiedAt" is not null
        and p."ageBannedAt" is null
        and (
          lower(coalesce(p.tier, '')) in ('pro', 'ultimate')
          or lower(coalesce(p.plan, '')) in ('pro', 'ultimate')
        )
        and (
          coalesce(p.pro_expires_at, p."proExpiresAt") is null
          or coalesce(p.pro_expires_at, p."proExpiresAt") > now()
        )
    )
    or exists (
      select 1
      from public.subscriptions s
      join public.profiles p on p.id = s.user_id
      where s.user_id = p_user_id
        and p."ageVerifiedAt" is not null
        and p."ageBannedAt" is null
        and lower(coalesce(s.status, '')) in ('active', 'approved', 'trialing')
        and (
          s.current_period_end is null
          or s.current_period_end > now()
        )
    )
  );
$$;


ALTER FUNCTION "private"."education_is_pro"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."mark_plan_credit_grant"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if upper(coalesce(new.tier, 'FREE')) in ('PRO', 'ULTIMATE', 'PREMIUM')
     and coalesce(new."proExpiresAt", new.pro_expires_at) is not null
     and coalesce(new."proExpiresAt", new.pro_expires_at) > pg_catalog.now()
     and (tg_op = 'INSERT' or new.tier is distinct from old.tier
          or coalesce(new."proExpiresAt", new.pro_expires_at) is distinct from coalesce(old."proExpiresAt", old.pro_expires_at)) then
    insert into private.user_credit_allowance_state(user_id, free_grant_date, weekly_grant_date)
    values (new.id, (pg_catalog.now() at time zone 'America/Bogota')::date, (pg_catalog.now() at time zone 'America/Bogota')::date)
    on conflict (user_id) do update
      set weekly_grant_date = (pg_catalog.now() at time zone 'America/Bogota')::date;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "private"."mark_plan_credit_grant"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."acquire_api_request_lease"("p_lease_key" "text", "p_user_id" "uuid", "p_request_id" "uuid", "p_lease_seconds" integer DEFAULT 300) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_acquired boolean := false;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF p_lease_key IS NULL OR pg_catalog.length(p_lease_key) < 1 OR pg_catalog.length(p_lease_key) > 512
     OR p_user_id IS NULL OR p_request_id IS NULL
     OR p_lease_seconds IS NULL OR p_lease_seconds < 30 OR p_lease_seconds > 900 THEN
    RAISE EXCEPTION 'Invalid API request lease parameters';
  END IF;

  WITH expired AS (
    SELECT lease_key
    FROM private.api_request_leases
    WHERE expires_at < v_now - interval '5 minutes'
    ORDER BY expires_at
    LIMIT 100
  )
  DELETE FROM private.api_request_leases AS leases
  USING expired
  WHERE leases.lease_key = expired.lease_key;

  INSERT INTO private.api_request_leases AS leases
    (lease_key, user_id, request_id, acquired_at, expires_at, updated_at)
  VALUES
    (p_lease_key, p_user_id, p_request_id, v_now,
     v_now + pg_catalog.make_interval(secs => p_lease_seconds), v_now)
  ON CONFLICT (lease_key) DO UPDATE
    SET user_id = EXCLUDED.user_id,
        request_id = EXCLUDED.request_id,
        acquired_at = EXCLUDED.acquired_at,
        expires_at = EXCLUDED.expires_at,
        updated_at = EXCLUDED.updated_at
    WHERE leases.expires_at <= v_now
  RETURNING true INTO v_acquired;

  RETURN COALESCE(v_acquired, false);
END;
$$;


ALTER FUNCTION "public"."acquire_api_request_lease"("p_lease_key" "text", "p_user_id" "uuid", "p_request_id" "uuid", "p_lease_seconds" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."adjust_credits"("p_owner_id" "uuid", "p_user_id" "uuid", "p_amount" integer, "p_reason" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE actor uuid := p_owner_id;
BEGIN
  IF actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = actor AND role = 'OWNER'
  ) THEN RAISE EXCEPTION 'No autorizado: se requiere rol OWNER'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'Usuario no encontrado';
  END IF;
  INSERT INTO public."Credits" ("userId", balance, "updatedAt")
  VALUES (p_user_id, p_amount, pg_catalog.now())
  ON CONFLICT ("userId") DO UPDATE
    SET balance = public."Credits".balance + EXCLUDED.balance,
        "updatedAt" = pg_catalog.now();
  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (p_user_id, p_amount, p_reason, pg_catalog.now());
  INSERT INTO public."AuditLog" (actorId, action, details)
  VALUES (actor, 'ADJUST_CREDITS',
    'Ajuste de crÃ©ditos para usuario ' || p_user_id || ': ' ||
    p_amount || ' crÃ©ditos. RazÃ³n: ' || p_reason);
END;
$$;


ALTER FUNCTION "public"."adjust_credits"("p_owner_id" "uuid", "p_user_id" "uuid", "p_amount" integer, "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid") RETURNS integer
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.apply_credit_allowance(p_user_id, null::text);
$$;


ALTER FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid", "p_timezone" "text") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_tier text;
  v_expires timestamptz;
  v_balance integer;
  v_free_date date;
  v_weekly_date date;
  v_today date := (pg_catalog.now() at time zone 'America/Bogota')::date;
  v_timezone text := 'America/Bogota';
  v_next_free_grant_at timestamptz;
  v_local_now timestamp without time zone;
  v_next_local_reset timestamp without time zone;
  v_weekly_credits integer := 0;
begin
  if p_user_id is null then
    raise exception 'INVALID_USER_ID';
  end if;

  if p_timezone is not null and pg_catalog.btrim(p_timezone) <> '' then
    if pg_catalog.length(p_timezone) > 100
       or not exists (
         select 1
         from pg_catalog.pg_timezone_names z
         where z.name = pg_catalog.btrim(p_timezone)
           and (pg_catalog.strpos(z.name, '/') > 0 or z.name = 'UTC')
       ) then
      raise exception 'INVALID_TIMEZONE';
    end if;
    v_timezone := pg_catalog.btrim(p_timezone);
  end if;

  insert into private.user_credit_allowance_state(
    user_id,
    free_grant_date,
    weekly_grant_date,
    timezone_name,
    next_free_grant_at
  )
  values (
    p_user_id,
    v_today - 1,
    null,
    v_timezone,
    pg_catalog.now()
  )
  on conflict (user_id) do nothing;

  select timezone_name, free_grant_date, weekly_grant_date, next_free_grant_at
    into v_timezone, v_free_date, v_weekly_date, v_next_free_grant_at
    from private.user_credit_allowance_state
    where user_id = p_user_id
    for update;

  if p_timezone is not null and pg_catalog.btrim(p_timezone) <> '' then
    v_timezone := pg_catalog.btrim(p_timezone);
    update private.user_credit_allowance_state
      set timezone_name = v_timezone
      where user_id = p_user_id;
  end if;

  select tier, coalesce("proExpiresAt", pro_expires_at)
    into v_tier, v_expires
    from public.profiles
    where id = p_user_id;

  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  if upper(coalesce(v_tier, 'FREE')) in ('PRO', 'ULTIMATE', 'PREMIUM')
     and v_expires is not null
     and v_expires > pg_catalog.now() then

    v_weekly_credits := case upper(v_tier)
      when 'ULTIMATE' then 45000
      else 30000
    end;

    if v_weekly_date is null or v_weekly_date < v_today - 7 then
      update public."Credits"
        set balance = balance + v_weekly_credits,
            "updatedAt" = pg_catalog.now()
        where "userId" = p_user_id
        returning balance into v_balance;

      if not found then
        insert into public."Credits"("userId", balance, "updatedAt")
        values (p_user_id, v_weekly_credits, pg_catalog.now())
        returning balance into v_balance;
      end if;

      insert into public."CreditLog"("userId", amount, reason, timestamp)
      values (
        p_user_id,
        v_weekly_credits,
        'WEEKLY_PLAN_GRANT:' || upper(v_tier),
        pg_catalog.now()
      );

      update private.user_credit_allowance_state
        set weekly_grant_date = v_today
        where user_id = p_user_id;
    else
      select balance into v_balance
        from public."Credits"
        where "userId" = p_user_id;
    end if;
  else
    if v_next_free_grant_at is null
       or v_next_free_grant_at <= pg_catalog.now() then

      update public."Credits"
        set balance = greatest(balance, 500),
            "updatedAt" = pg_catalog.now()
        where "userId" = p_user_id
        returning balance into v_balance;

      if not found then
        insert into public."Credits"("userId", balance, "updatedAt")
        values (p_user_id, 500, pg_catalog.now())
        returning balance into v_balance;
      end if;

      v_local_now := pg_catalog.now() at time zone v_timezone;

      if v_local_now::time < time '09:00' then
        v_next_local_reset := v_local_now::date + time '09:00';
      else
        v_next_local_reset := (v_local_now::date + 1) + time '09:00';
      end if;

      v_next_free_grant_at := v_next_local_reset at time zone v_timezone;

      update private.user_credit_allowance_state
        set free_grant_date = v_today,
            next_free_grant_at = v_next_free_grant_at,
            timezone_name = v_timezone
        where user_id = p_user_id;
    else
      select balance into v_balance
        from public."Credits"
        where "userId" = p_user_id;
    end if;
  end if;

  return coalesce(v_balance, 0);
end;
$$;


ALTER FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid", "p_timezone" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."approve_recharge"("p_request_id" "text", "p_owner_id" "uuid") RETURNS TABLE("error" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE recharge_record record; plan_record record; actor uuid := p_owner_id;
BEGIN
  IF actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = actor AND role = 'OWNER'
  ) THEN RAISE EXCEPTION 'No autorizado: se requiere rol OWNER'; END IF;
  SELECT * INTO recharge_record FROM public."PendingRecharge"
    WHERE id = p_request_id AND status = 'PENDING' FOR UPDATE;
  IF NOT FOUND THEN error := 'RECHARGE_NOT_PENDING'; RETURN NEXT; RETURN; END IF;
  SELECT * INTO plan_record FROM public."BillingPlan"
    WHERE id = recharge_record."packageId";
  IF NOT FOUND THEN RAISE EXCEPTION 'Plan no encontrado'; END IF;
  INSERT INTO public."Credits" ("userId", balance, "updatedAt")
    VALUES (recharge_record."userId", plan_record.credits, pg_catalog.now())
  ON CONFLICT ("userId") DO UPDATE
    SET balance = public."Credits".balance + EXCLUDED.balance,
        "updatedAt" = pg_catalog.now();
  IF plan_record.tier IS NOT NULL THEN
    UPDATE public.profiles
      SET tier = plan_record.tier,
          "proExpiresAt" = pg_catalog.now() +
            (COALESCE(plan_record."tierDurationDays", 0) * interval '1 day')
      WHERE id = recharge_record."userId";
  END IF;
  UPDATE public."PendingRecharge"
    SET status = 'APPROVED', "resolvedAt" = pg_catalog.now(), "resolvedBy" = actor
    WHERE id = p_request_id AND status = 'PENDING';
  INSERT INTO public."AuditLog" (actorId, action, details)
    VALUES (actor, 'APPROVE_RECHARGE',
      'Recarga aprobada para usuario ' || recharge_record."userId" ||
      ' con ' || plan_record.credits || ' crÃ©ditos');
  error := NULL; RETURN NEXT;
END;
$$;


ALTER FUNCTION "public"."approve_recharge"("p_request_id" "text", "p_owner_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assert_owner"("p_owner_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_role text;
begin
  if p_owner_id is null then
    raise exception 'OWNER_ID_REQUIRED';
  end if;

  select role
  into v_role
  from public.profiles
  where id = p_owner_id;

  if v_role is distinct from 'OWNER' then
    raise exception 'OWNER_REQUIRED';
  end if;
end;
$$;


ALTER FUNCTION "public"."assert_owner"("p_owner_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."charge_ai_credit_to_cost"("p_reservation_id" "uuid", "p_total_cost" integer) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_res private.ai_credit_reservations%ROWTYPE;
  v_remaining integer;
  v_target integer;
  v_extra integer;
BEGIN
  IF p_reservation_id IS NULL OR p_total_cost IS NULL
     OR p_total_cost < 1 OR p_total_cost > 100000 THEN
    RAISE EXCEPTION 'Invalid AI credit settlement parameters';
  END IF;

  SELECT * INTO v_res
  FROM private.ai_credit_reservations
  WHERE id = p_reservation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'AI_RESERVATION_NOT_FOUND';
  END IF;

  IF v_res.status = 'COMMITTED' THEN
    SELECT balance INTO v_remaining
    FROM public."Credits" WHERE "userId" = v_res.user_id;
    RETURN pg_catalog.jsonb_build_object(
      'sufficient', true,
      'remaining_balance', coalesce(v_remaining, 0),
      'charged', coalesce(v_res.final_cost, v_res.reserved_amount)
    );
  END IF;

  IF v_res.status <> 'RESERVED' THEN
    RAISE EXCEPTION 'AI_RESERVATION_NOT_ACTIVE';
  END IF;

  v_target := greatest(p_total_cost, v_res.reserved_amount);
  v_extra := v_target - v_res.reserved_amount;

  IF v_extra > 0 THEN
    UPDATE public."Credits" AS c
    SET balance = c.balance - v_extra,
        "updatedAt" = pg_catalog.now()
    WHERE c."userId" = v_res.user_id AND c.balance >= v_extra
    RETURNING c.balance INTO v_remaining;

    IF NOT FOUND THEN
      -- Do not partially charge or expose a paid result. The edge handler
      -- refunds the still-reserved base amount when it returns 402.
      SELECT balance INTO v_remaining
      FROM public."Credits"
      WHERE "userId" = v_res.user_id;

      IF NOT FOUND THEN RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND'; END IF;

      RETURN pg_catalog.jsonb_build_object(
        'sufficient', false,
        'remaining_balance', v_remaining,
        'required_extra', v_extra,
        'charged', 0
      );
    END IF;

    INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
    VALUES (
      v_res.user_id,
      -v_extra,
      'AI_USAGE_TIME:' || v_res.reason || ':total=' || v_target::text,
      pg_catalog.now()
    );
  ELSE
    SELECT balance INTO v_remaining
    FROM public."Credits"
    WHERE "userId" = v_res.user_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND'; END IF;
  END IF;

  UPDATE private.ai_credit_reservations
  SET reserved_amount = v_target
  WHERE id = p_reservation_id AND status = 'RESERVED';

  RETURN pg_catalog.jsonb_build_object(
    'sufficient', true,
    'remaining_balance', v_remaining,
    'charged', v_target
  );
END;
$$;


ALTER FUNCTION "public"."charge_ai_credit_to_cost"("p_reservation_id" "uuid", "p_total_cost" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_email_exists"("p_email" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.profiles
    where email = lower(trim(p_email))
  );
$$;


ALTER FUNCTION "public"."check_email_exists"("p_email" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."commit_ai_credit"("p_reservation_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_res private.ai_credit_reservations%ROWTYPE;
BEGIN
  IF p_reservation_id IS NULL THEN
    RAISE EXCEPTION 'Invalid AI reservation ID';
  END IF;

  SELECT * INTO v_res
  FROM private.ai_credit_reservations
  WHERE id = p_reservation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'AI_RESERVATION_NOT_FOUND';
  END IF;

  IF v_res.status = 'COMMITTED' THEN
    RETURN true;
  END IF;

  IF v_res.status <> 'RESERVED' THEN
    RETURN false;
  END IF;

  -- The Edge Function settles the exact elapsed-time cost first.
  -- Commit only the amount already reserved/settled; never bill twice.
  UPDATE private.ai_credit_reservations
  SET status = 'COMMITTED',
      final_cost = reserved_amount,
      resolved_at = pg_catalog.clock_timestamp()
  WHERE id = p_reservation_id AND status = 'RESERVED';

  RETURN FOUND;
END;
$$;


ALTER FUNCTION "public"."commit_ai_credit"("p_reservation_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."consume_api_rate_limit"("p_key" "text", "p_limit" integer, "p_window_seconds" integer) RETURNS TABLE("allowed" boolean, "remaining" integer, "retry_after_seconds" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_count integer;
  v_reset_at timestamptz;
  v_seconds integer;
BEGIN
  IF p_key IS NULL OR pg_catalog.length(p_key) = 0 OR pg_catalog.length(p_key) > 256
     OR p_limit IS NULL OR p_limit < 1 OR p_limit > 10000
     OR p_window_seconds IS NULL OR p_window_seconds < 1 OR p_window_seconds > 3600 THEN
    RAISE EXCEPTION 'Invalid rate limit parameters';
  END IF;

  INSERT INTO private.api_rate_limits AS buckets (rate_key, request_count, reset_at, updated_at)
  VALUES (p_key, 1, v_now + pg_catalog.make_interval(secs => p_window_seconds), v_now)
  ON CONFLICT (rate_key) DO UPDATE
  SET request_count = CASE WHEN buckets.reset_at <= v_now THEN 1 ELSE buckets.request_count + 1 END,
      reset_at = CASE WHEN buckets.reset_at <= v_now
        THEN v_now + pg_catalog.make_interval(secs => p_window_seconds) ELSE buckets.reset_at END,
      updated_at = v_now
  RETURNING request_count, reset_at INTO v_count, v_reset_at;

  WITH expired AS (
    SELECT rate_key FROM private.api_rate_limits
    WHERE reset_at < v_now - interval '5 minutes'
    ORDER BY reset_at LIMIT 100
  )
  DELETE FROM private.api_rate_limits AS old USING expired
  WHERE old.rate_key = expired.rate_key;

  v_seconds := pg_catalog.ceil(extract(epoch FROM (v_reset_at - v_now)))::integer;
  allowed := v_count <= p_limit;
  remaining := CASE WHEN p_limit > v_count THEN p_limit - v_count ELSE 0 END;
  retry_after_seconds := CASE WHEN v_seconds > 1 THEN v_seconds ELSE 1 END;
  RETURN NEXT;
END;
$$;


ALTER FUNCTION "public"."consume_api_rate_limit"("p_key" "text", "p_limit" integer, "p_window_seconds" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."consume_credit"("p_user_id" "uuid") RETURNS TABLE("remaining_balance" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN
  IF auth.uid() IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'No autorizado'; END IF;
  UPDATE public."Credits" SET balance = balance - 1, "updatedAt" = pg_catalog.now()
  WHERE "userId" = p_user_id AND balance > 0 RETURNING balance INTO remaining_balance;
  IF NOT FOUND THEN RAISE EXCEPTION 'CrÃ©ditos insuficientes'; END IF;
  RETURN NEXT;
END; $$;


ALTER FUNCTION "public"."consume_credit"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."consume_free_coder_request"("p_user_id" "uuid", "p_limit" integer DEFAULT 5) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_count integer;
  v_today date := (pg_catalog.now() at time zone 'America/Bogota')::date;
begin
  if p_user_id is null or p_limit < 1 or p_limit > 100 then raise exception 'INVALID_CODER_LIMIT'; end if;
  insert into private.user_coder_daily_usage(user_id, usage_date, requests)
  values (p_user_id, v_today, 1)
  on conflict (user_id, usage_date)
  do update set requests = private.user_coder_daily_usage.requests + 1
  returning requests into v_count;
  return v_count <= p_limit;
end;
$$;


ALTER FUNCTION "public"."consume_free_coder_request"("p_user_id" "uuid", "p_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_has_pro"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'private', 'pg_temp'
    AS $$
  select private.education_is_pro((select auth.uid()));
$$;


ALTER FUNCTION "public"."education_has_pro"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_join_classroom"("p_join_code" "text") RETURNS TABLE("classroom_id" "uuid", "classroom_name" "text", "membership_status" "text", "joined_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
declare
  v_user_id uuid := auth.uid();
  v_classroom public.education_classrooms%rowtype;
  v_joined_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if not private.education_is_pro(v_user_id) then
    raise exception 'Pro subscription required' using errcode = '42501';
  end if;

  if p_join_code is null or length(trim(p_join_code)) <> 8 then
    raise exception 'Invalid classroom code' using errcode = '22023';
  end if;

  select c.* into v_classroom
  from public.education_classrooms c
  where c.join_code = upper(trim(p_join_code))
    and c.is_archived = false
  limit 1;

  if not found then
    raise exception 'Classroom not found or archived' using errcode = 'P0002';
  end if;

  if v_classroom.teacher_id = v_user_id then
    raise exception 'The classroom owner cannot join as a student' using errcode = '22023';
  end if;

  insert into public.education_classroom_members (
    classroom_id, student_id, status, joined_at, removed_at
  )
  values (
    v_classroom.id, v_user_id, 'active', now(), null
  )
  on conflict (classroom_id, student_id)
  do update set
    status = 'active',
    joined_at = case
      when public.education_classroom_members.status = 'active'
        then public.education_classroom_members.joined_at
      else now()
    end,
    removed_at = null
  returning education_classroom_members.joined_at into v_joined_at;

  return query
    select v_classroom.id, v_classroom.name, 'active'::text, v_joined_at;
end;
$$;


ALTER FUNCTION "public"."education_join_classroom"("p_join_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_log_grade_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
declare
  v_classroom_id uuid;
begin
  select a.classroom_id into v_classroom_id
  from public.education_assessments a
  where a.id = new.assessment_id;

  insert into public.education_grade_history (
    grade_id, assessment_id, classroom_id, student_id, actor_id,
    action, previous_score, new_score, previous_feedback, new_feedback
  )
  values (
    new.id, new.assessment_id, v_classroom_id, new.student_id, auth.uid(),
    case when tg_op = 'INSERT' then 'created' else 'updated' end,
    case when tg_op = 'UPDATE' then old.score else null end,
    new.score,
    case when tg_op = 'UPDATE' then old.feedback else null end,
    new.feedback
  );

  return new;
end;
$$;


ALTER FUNCTION "public"."education_log_grade_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_prevent_invalid_max_score"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
begin
  if new.max_score < old.max_score and exists (
    select 1
    from public.education_grades g
    where g.assessment_id = old.id
      and g.score > new.max_score
  ) then
    raise exception 'Maximum score cannot be lower than an existing grade' using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."education_prevent_invalid_max_score"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
begin
  new.updated_at := now();
  return new;
end;
$$;


ALTER FUNCTION "public"."education_set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."education_validate_grade"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
declare
  v_classroom_id uuid;
  v_max_score numeric(8,2);
begin
  select a.classroom_id, a.max_score
    into v_classroom_id, v_max_score
  from public.education_assessments a
  where a.id = new.assessment_id;

  if not found then
    raise exception 'Assessment not found' using errcode = 'P0002';
  end if;

  if new.score > v_max_score then
    raise exception 'Score cannot exceed the assessment maximum' using errcode = '23514';
  end if;

  if not exists (
    select 1
    from public.education_classroom_members m
    where m.classroom_id = v_classroom_id
      and m.student_id = new.student_id
      and m.status = 'active'
  ) then
    raise exception 'Student is not an active member of this classroom' using errcode = '23514';
  end if;

  if tg_op = 'INSERT' then
    new.graded_at := coalesce(new.graded_at, now());
  end if;
  new.updated_at := now();
  return new;
end;
$$;


ALTER FUNCTION "public"."education_validate_grade"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."fulfill_verified_payment"("p_provider" "text", "p_provider_order_id" "text", "p_event_id" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_plan public."BillingPlan"%ROWTYPE;
  v_inserted integer;
  v_now timestamptz := now();
BEGIN
  IF p_provider NOT IN ('paypal', 'airtm')
     OR p_provider_order_id IS NULL
     OR length(p_provider_order_id) < 1
     OR length(p_provider_order_id) > 255 THEN
    RAISE EXCEPTION 'INVALID_PAYMENT_REFERENCE' USING ERRCODE = '22023';
  END IF;

  SELECT *
    INTO v_payment
    FROM public.payments AS p
   WHERE p.provider = p_provider
     AND p.provider_order_id = p_provider_order_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'PAYMENT_NOT_FOUND');
  END IF;

  IF p_event_id IS NOT NULL AND length(p_event_id) > 255 THEN
    RAISE EXCEPTION 'INVALID_PAYMENT_EVENT_ID' USING ERRCODE = '22023';
  END IF;

  IF p_event_id IS NOT NULL THEN
    INSERT INTO public.processed_webhook_events (id, event_type)
    VALUES (p_provider || ':' || p_event_id, p_provider || '_payment_verified')
    ON CONFLICT (id) DO NOTHING;

    GET DIAGNOSTICS v_inserted = ROW_COUNT;
    IF v_inserted = 0 THEN
      RETURN jsonb_build_object('ok', true, 'duplicate', true, 'status', v_payment.status);
    END IF;
  END IF;

  IF v_payment.status = 'COMPLETED' THEN
    RETURN jsonb_build_object(
      'ok', true, 'duplicate', true, 'status', v_payment.status,
      'creditsGranted', v_payment.credits_granted
    );
  END IF;

  IF v_payment.status <> 'PENDING' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'PAYMENT_NOT_PENDING', 'status', v_payment.status);
  END IF;

  IF v_payment.package_id IS NULL THEN
    RAISE EXCEPTION 'PAYMENT_PACKAGE_MISSING';
  END IF;

  SELECT *
    INTO v_plan
    FROM public."BillingPlan"
   WHERE id = v_payment.package_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PAYMENT_PACKAGE_NOT_FOUND';
  END IF;

  IF v_payment.currency <> 'USD'
     OR round(v_payment.amount, 2) <> round(v_plan.priceusd::numeric, 2) THEN
    RAISE EXCEPTION 'PAYMENT_AMOUNT_OR_CURRENCY_MISMATCH';
  END IF;

  INSERT INTO public."Credits" ("userId", balance, "updatedAt")
  VALUES (v_payment.user_id, v_plan.credits, v_now)
  ON CONFLICT ("userId") DO UPDATE
    SET balance = public."Credits".balance + EXCLUDED.balance,
        "updatedAt" = v_now;

  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (
    v_payment.user_id, v_plan.credits,
    'PAYMENT:' || p_provider || ':' || p_provider_order_id, v_now
  );

  IF v_plan.tier IS NOT NULL THEN
    UPDATE public.profiles
       SET tier = v_plan.tier,
           "proExpiresAt" =
             GREATEST(COALESCE("proExpiresAt", v_now), v_now)
             + (COALESCE(v_plan."tierDurationDays", 0) * interval '1 day'),
           "pro_expires_at" =
             GREATEST(COALESCE("pro_expires_at", v_now), v_now)
             + (COALESCE(v_plan."tierDurationDays", 0) * interval '1 day')
     WHERE id = v_payment.user_id;
  END IF;

  UPDATE public.payments
     SET status = 'COMPLETED',
         credits_granted = v_plan.credits,
         completed_at = v_now,
         updated_at = v_now
   WHERE id = v_payment.id;

  RETURN jsonb_build_object(
    'ok', true, 'duplicate', false, 'status', 'COMPLETED',
    'creditsGranted', v_plan.credits
  );
END;
$$;


ALTER FUNCTION "public"."fulfill_verified_payment"("p_provider" "text", "p_provider_order_id" "text", "p_event_id" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_credit_reset_info"("p_user_id" "uuid") RETURNS "jsonb"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select pg_catalog.jsonb_build_object(
    'nextResetAt', s.next_free_grant_at,
    'timezone', s.timezone_name
  )
  from private.user_credit_allowance_state s
  where s.user_id = p_user_id;
$$;


ALTER FUNCTION "public"."get_credit_reset_info"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  normalized_email text := lower(btrim(coalesce(NEW.email, '')));
  conflicting_profile_id uuid;
  conflicting_profile_email text;
BEGIN
  IF normalized_email = '' THEN
    RAISE EXCEPTION 'Cannot create profile without an email address';
  END IF;

  BEGIN
    INSERT INTO public.profiles (id, email, role, tier, "createdAt")
    VALUES (NEW.id, normalized_email, 'USER', 'FREE', pg_catalog.now())
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  EXCEPTION WHEN unique_violation THEN
    SELECT p.id, p.email
      INTO conflicting_profile_id, conflicting_profile_email
    FROM public.profiles p
    WHERE lower(p.email) = normalized_email
    ORDER BY p.created_at
    LIMIT 1
    FOR UPDATE;

    IF conflicting_profile_id IS NULL OR conflicting_profile_id = NEW.id THEN
      RAISE;
    END IF;

    IF EXISTS (
      SELECT 1
      FROM auth.users u
      WHERE u.id = conflicting_profile_id
         OR (lower(u.email) = normalized_email AND u.id <> NEW.id)
    ) THEN
      RAISE;
    END IF;

    INSERT INTO private.profile_email_conflicts
      (old_profile_id, original_email, new_auth_id)
    VALUES
      (conflicting_profile_id, conflicting_profile_email, NEW.id);

    UPDATE public.profiles
    SET email = 'orphaned+' || conflicting_profile_id::text || '@invalid.numination.local'
    WHERE id = conflicting_profile_id;

    INSERT INTO public.profiles (id, email, role, tier, "createdAt")
    VALUES (NEW.id, normalized_email, 'USER', 'FREE', pg_catalog.now());
  END;

  INSERT INTO public."Credits" ("userId", balance, "updatedAt")
  VALUES (NEW.id, 2000, pg_catalog.now())
  ON CONFLICT ("userId") DO NOTHING;

  IF FOUND THEN
    INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
    VALUES (NEW.id, 2000, 'SIGNUP_INITIAL_GRANT', pg_catalog.now());
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."match_memories"("query_embedding" "extensions"."vector", "match_threshold" double precision DEFAULT 0.35, "match_count" integer DEFAULT 8, "filter_user_id" "uuid" DEFAULT NULL::"uuid") RETURNS TABLE("id" "text", "userId" "uuid", "projectId" "text", "title" "text", "content" "text", "type" "text", "pinned" boolean, "similarity" double precision)
    LANGUAGE "sql" STABLE
    SET "search_path" TO 'public', 'extensions', 'pg_temp'
    AS $$
  select
    m.id,
    m."userId",
    m."projectId",
    m.title,
    m.content,
    m.type,
    m.pinned,
    1 - (m.embedding <=> query_embedding) as similarity
  from public."Memory" m
  where m.embedding is not null
    and (filter_user_id is null or m."userId" = filter_user_id)
    and 1 - (m.embedding <=> query_embedding) >= match_threshold
  order by m.embedding <=> query_embedding asc
  limit least(greatest(match_count, 1), 50);
$$;


ALTER FUNCTION "public"."match_memories"("query_embedding" "extensions"."vector", "match_threshold" double precision, "match_count" integer, "filter_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_ack_job"("p_msg_id" bigint) RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select pgmq.archive('numination_tasks', p_msg_id);
$$;


ALTER FUNCTION "public"."numination_ack_job"("p_msg_id" bigint) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_claim_jobs"("p_qty" integer DEFAULT 5, "p_visibility_seconds" integer DEFAULT 180) RETURNS TABLE("msg_id" bigint, "read_ct" integer, "enqueued_at" timestamp with time zone, "vt" timestamp with time zone, "message" "jsonb")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if p_qty < 1 or p_qty > 25 then
    raise exception 'p_qty must be between 1 and 25' using errcode = '22023';
  end if;
  if p_visibility_seconds < 30 or p_visibility_seconds > 900 then
    raise exception 'visibility timeout must be between 30 and 900 seconds' using errcode = '22023';
  end if;

  return query
    select r.msg_id, r.read_ct, r.enqueued_at, r.vt, r.message
      from pgmq.read('numination_tasks', p_visibility_seconds, p_qty) r;
end;
$$;


ALTER FUNCTION "public"."numination_claim_jobs"("p_qty" integer, "p_visibility_seconds" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_cleanup_queue_retention"("p_retention_days" integer DEFAULT 30) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_cutoff timestamptz;
  v_jobs bigint := 0;
  v_task_archive bigint := 0;
  v_dead_archive bigint := 0;
  v_dedupe bigint := 0;
begin
  if p_retention_days is null or p_retention_days < 7 or p_retention_days > 365 then
    raise exception 'INVALID_QUEUE_RETENTION_DAYS' using errcode='22023';
  end if;

  v_cutoff := pg_catalog.clock_timestamp()
    - pg_catalog.make_interval(days => p_retention_days);

  delete from public.numination_ai_jobs
  where status in ('completed','failed','cancelled')
    and coalesce(completed_at, updated_at) < v_cutoff;
  get diagnostics v_jobs = row_count;

  delete from pgmq.a_numination_tasks
  where archived_at < v_cutoff;
  get diagnostics v_task_archive = row_count;

  delete from pgmq.a_numination_dead_letters
  where archived_at < v_cutoff;
  get diagnostics v_dead_archive = row_count;

  delete from private.numination_queue_dedupe
  where expires_at <= pg_catalog.clock_timestamp();
  get diagnostics v_dedupe = row_count;

  return pg_catalog.jsonb_build_object(
    'retention_days', p_retention_days,
    'jobs_deleted', v_jobs,
    'task_archive_deleted', v_task_archive,
    'dead_letter_archive_deleted', v_dead_archive,
    'dedupe_deleted', v_dedupe,
    'cutoff', v_cutoff
  );
end;
$$;


ALTER FUNCTION "public"."numination_cleanup_queue_retention"("p_retention_days" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_dead_letter_job"("p_msg_id" bigint, "p_message" "jsonb", "p_failure_code" "text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_dead_id bigint;
  v_archived boolean;
begin
  if p_msg_id is null or p_msg_id <= 0 then
    raise exception 'Invalid message id' using errcode = '22023';
  end if;
  if p_message is null or pg_catalog.octet_length(p_message::text) > 65536 then
    raise exception 'Invalid dead-letter payload' using errcode = '22023';
  end if;

  select pgmq.send(
    'numination_dead_letters',
    jsonb_build_object(
      'original_msg_id', p_msg_id,
      'failure_code', left(coalesce(p_failure_code, 'UNKNOWN'), 80),
      'failed_at', now(),
      'original_message', p_message
    )
  ) into v_dead_id;

  select pgmq.archive('numination_tasks', p_msg_id) into v_archived;

  if not coalesce(v_archived, false) then
    raise exception 'Original message was not archived; transaction rolled back' using errcode = '40001';
  end if;

  return v_dead_id;
end;
$$;


ALTER FUNCTION "public"."numination_dead_letter_job"("p_msg_id" bigint, "p_message" "jsonb", "p_failure_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_enqueue_ai_job"("p_job_id" "uuid", "p_user_id" "uuid", "p_job_type" "text", "p_payload" "jsonb", "p_idempotency_key" "text", "p_chat_id" "text" DEFAULT NULL::"text", "p_project_id" "text" DEFAULT NULL::"text") RETURNS TABLE("job_id" "uuid", "status" "text", "duplicate" boolean)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_existing public.numination_ai_jobs%rowtype;
  v_inserted uuid;
  v_queue_msg_id bigint;
  v_payload_hash text;
  v_pending bigint;
BEGIN
  IF p_job_id IS NULL OR p_user_id IS NULL
     OR p_job_type NOT IN ('ai.chat', 'ai.coder')
     OR p_payload IS NULL
     OR pg_catalog.octet_length(p_payload::text) > 1048576
     OR p_idempotency_key IS NULL
     OR pg_catalog.length(p_idempotency_key) < 8
     OR pg_catalog.length(p_idempotency_key) > 128 THEN
    RAISE EXCEPTION 'INVALID_AI_JOB' USING errcode = '22023';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = p_user_id
  ) THEN
    RAISE EXCEPTION 'AI_JOB_USER_NOT_FOUND' USING errcode = '23503';
  END IF;

  v_payload_hash := pg_catalog.md5(p_job_type || ':' || p_payload::text);

  SELECT j.* INTO v_existing
  FROM public.numination_ai_jobs AS j
  WHERE j.user_id = p_user_id
    AND j.idempotency_key = p_idempotency_key;

  IF FOUND THEN
    IF v_existing.request_hash <> v_payload_hash THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING errcode = '22023';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  SELECT count(*) INTO v_pending
  FROM public.numination_ai_jobs AS j
  WHERE j.status IN ('queued', 'processing');

  IF v_pending >= 10000 THEN
    RAISE EXCEPTION 'AI_QUEUE_CAPACITY_REACHED' USING errcode = '53300';
  END IF;

  INSERT INTO public.numination_ai_jobs (
    id, user_id, job_type, payload, request_hash,
    idempotency_key, chat_id, project_id, status
  )
  VALUES (
    p_job_id, p_user_id, p_job_type, p_payload, v_payload_hash,
    p_idempotency_key, p_chat_id, p_project_id, 'queued'
  )
  ON CONFLICT (user_id, idempotency_key) DO NOTHING
  RETURNING id INTO v_inserted;

  IF v_inserted IS NULL THEN
    SELECT j.* INTO v_existing
    FROM public.numination_ai_jobs AS j
    WHERE j.user_id = p_user_id
      AND j.idempotency_key = p_idempotency_key;

    IF NOT FOUND OR v_existing.request_hash <> v_payload_hash THEN
      RAISE EXCEPTION 'IDEMPOTENCY_KEY_REUSED' USING errcode = '22023';
    END IF;

    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  SELECT pgmq.send(
    'numination_tasks',
    pg_catalog.jsonb_build_object(
      'job_id', p_job_id::text,
      'job_type', p_job_type,
      'payload', '{}'::jsonb,
      'queued_at', pg_catalog.clock_timestamp()
    )
  ) INTO v_queue_msg_id;

  UPDATE public.numination_ai_jobs
  SET queue_msg_id = v_queue_msg_id,
      updated_at = pg_catalog.clock_timestamp()
  WHERE id = p_job_id;

  RETURN QUERY SELECT p_job_id, 'queued'::text, false;
END;
$$;


ALTER FUNCTION "public"."numination_enqueue_ai_job"("p_job_id" "uuid", "p_user_id" "uuid", "p_job_type" "text", "p_payload" "jsonb", "p_idempotency_key" "text", "p_chat_id" "text", "p_project_id" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_enqueue_job"("p_job_type" "text", "p_payload" "jsonb", "p_dedupe_key" "text") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_msg_id bigint;
  v_inserted boolean := false;
  v_queue_depth bigint;
begin
  if p_job_type is null or p_job_type !~ '^[a-z][a-z0-9_.-]{1,63}$' then
    raise exception 'Invalid job type' using errcode = '22023';
  end if;
  if p_payload is null or pg_catalog.octet_length(p_payload::text) > 65536 then
    raise exception 'Payload must be at most 64 KiB' using errcode = '22023';
  end if;
  if p_dedupe_key is null or pg_catalog.length(p_dedupe_key) < 8 or pg_catalog.length(p_dedupe_key) > 200 then
    raise exception 'A deduplication key between 8 and 200 characters is required' using errcode = '22023';
  end if;

  delete from private.numination_queue_dedupe
   where dedupe_key = p_dedupe_key and expires_at <= now();

  insert into private.numination_queue_dedupe(dedupe_key, msg_id, expires_at)
  values (p_dedupe_key, null, now() + interval '24 hours')
  on conflict (dedupe_key) do nothing;

  get diagnostics v_inserted = row_count;

  if not v_inserted then
    select d.msg_id into v_msg_id
      from private.numination_queue_dedupe d
     where d.dedupe_key = p_dedupe_key;
    if v_msg_id is not null then
      return v_msg_id;
    end if;
    raise exception 'Duplicate enqueue is being committed; retry shortly' using errcode = '55P03';
  end if;

  select coalesce(m.queue_length, 0) into v_queue_depth
    from pgmq.metrics('numination_tasks') m;

  if coalesce(v_queue_depth, 0) >= 100000 then
    delete from private.numination_queue_dedupe where dedupe_key = p_dedupe_key;
    raise exception 'Queue is at capacity; retry later' using errcode = '53300';
  end if;

  select pgmq.send(
    'numination_tasks',
    jsonb_build_object(
      'job_id', p_dedupe_key,
      'job_type', p_job_type,
      'payload', p_payload,
      'queued_at', now()
    )
  ) into v_msg_id;

  update private.numination_queue_dedupe
     set msg_id = v_msg_id
   where dedupe_key = p_dedupe_key;

  return v_msg_id;
end;
$_$;


ALTER FUNCTION "public"."numination_enqueue_job"("p_job_type" "text", "p_payload" "jsonb", "p_dedupe_key" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_finish_ai_job"("p_job_id" "uuid", "p_reservation_id" "uuid", "p_result" "jsonb") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_job public.numination_ai_jobs%rowtype;
  v_committed boolean;
begin
  if p_job_id is null or p_reservation_id is null or p_result is null
     or pg_catalog.octet_length(p_result::text) > 1048576 then
    raise exception 'INVALID_AI_JOB_FINISH_PARAMETERS' using errcode='22023';
  end if;

  select * into v_job
  from public.numination_ai_jobs
  where id = p_job_id
  for update;

  if not found then
    raise exception 'AI_JOB_NOT_FOUND' using errcode='P0002';
  end if;

  if v_job.status = 'completed' then
    return true;
  end if;

  if v_job.status <> 'processing' then
    raise exception 'AI_JOB_NOT_PROCESSING' using errcode='55000';
  end if;

  select public.commit_ai_credit(p_reservation_id) into v_committed;
  if not coalesce(v_committed, false) then
    raise exception 'AI_CREDIT_COMMIT_FAILED' using errcode='55000';
  end if;

  update public.numination_ai_jobs
  set status = 'completed',
      result = p_result,
      error_code = null,
      error_message = null,
      completed_at = pg_catalog.clock_timestamp(),
      updated_at = pg_catalog.clock_timestamp()
  where id = p_job_id and status = 'processing';

  if not found then
    raise exception 'AI_JOB_STATE_CHANGED_DURING_FINISH' using errcode='40001';
  end if;

  return true;
end;
$$;


ALTER FUNCTION "public"."numination_finish_ai_job"("p_job_id" "uuid", "p_reservation_id" "uuid", "p_result" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_queue_metrics"() RETURNS TABLE("queue_name" "text", "queue_length" bigint, "oldest_msg_age_sec" integer, "total_messages" bigint, "scrape_time" timestamp with time zone)
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select m.queue_name, m.queue_length, m.oldest_msg_age_sec, m.total_messages, m.scrape_time
    from pgmq.metrics('numination_tasks') m
  union all
  select m.queue_name, m.queue_length, m.oldest_msg_age_sec, m.total_messages, m.scrape_time
    from pgmq.metrics('numination_dead_letters') m;
$$;


ALTER FUNCTION "public"."numination_queue_metrics"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_retry_job"("p_msg_id" bigint, "p_delay_seconds" integer DEFAULT 15) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if p_delay_seconds < 1 or p_delay_seconds > 3600 then
    raise exception 'Retry delay must be between 1 and 3600 seconds' using errcode = '22023';
  end if;
  perform pgmq.set_vt('numination_tasks', p_msg_id, p_delay_seconds);
  return true;
end;
$$;


ALTER FUNCTION "public"."numination_retry_job"("p_msg_id" bigint, "p_delay_seconds" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_worker_acquire_slot"("p_worker_id" "uuid", "p_lease_seconds" integer DEFAULT 150) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_limit integer;
  v_count integer;
begin
  if p_worker_id is null or p_lease_seconds < 30 or p_lease_seconds > 300 then
    raise exception 'INVALID_WORKER_SLOT_PARAMETERS' using errcode='22023';
  end if;

  select max_slots into v_limit
  from private.numination_worker_gate
  where singleton = true
  for update;

  delete from private.numination_worker_slots
  where expires_at <= pg_catalog.clock_timestamp();

  if exists (
    select 1 from private.numination_worker_slots
    where worker_id = p_worker_id
  ) then
    update private.numination_worker_slots
    set expires_at = pg_catalog.clock_timestamp() + pg_catalog.make_interval(secs => p_lease_seconds)
    where worker_id = p_worker_id;
    return true;
  end if;

  select count(*) into v_count from private.numination_worker_slots;
  if v_count >= v_limit then return false; end if;

  insert into private.numination_worker_slots(worker_id,expires_at)
  values (p_worker_id, pg_catalog.clock_timestamp() + pg_catalog.make_interval(secs => p_lease_seconds));

  return true;
end;
$$;


ALTER FUNCTION "public"."numination_worker_acquire_slot"("p_worker_id" "uuid", "p_lease_seconds" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."numination_worker_release_slot"("p_worker_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  delete from private.numination_worker_slots where worker_id = p_worker_id;
  return found;
end;
$$;


ALTER FUNCTION "public"."numination_worker_release_slot"("p_worker_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."protect_profile_privileged_columns"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public'
    AS $$
begin
  -- Requests through Supabase's authenticated API carry auth.uid(); the
  -- server's Prisma connection does not and is the only path allowed to
  -- approve billing changes.
  if auth.uid() is not null and new.role is distinct from old.role then
    raise exception 'role changes are not allowed';
  end if;

  if auth.uid() is not null and new.tier is distinct from old.tier then
    raise exception 'tier changes are not allowed';
  end if;

  if auth.uid() is not null and new."proExpiresAt" is distinct from old."proExpiresAt" then
    raise exception 'Pro expiry changes are not allowed';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "public"."protect_profile_privileged_columns"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."refund_ai_credit"("p_reservation_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_user_id uuid;
  v_reason text;
  v_amount integer;
  v_status text;
BEGIN
  IF p_reservation_id IS NULL THEN
    RAISE EXCEPTION 'Invalid AI reservation ID';
  END IF;

  SELECT user_id, reason, reserved_amount, status
    INTO v_user_id, v_reason, v_amount, v_status
  FROM private.ai_credit_reservations
  WHERE id = p_reservation_id
  FOR UPDATE;

  IF NOT FOUND OR v_status <> 'RESERVED' THEN
    RETURN false;
  END IF;

  UPDATE public."Credits" AS c
  SET balance = c.balance + v_amount,
      "updatedAt" = pg_catalog.now()
  WHERE c."userId" = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND';
  END IF;

  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (v_user_id, v_amount, 'AI_REFUND:' || v_reason, pg_catalog.now());

  UPDATE private.ai_credit_reservations
  SET status = 'REFUNDED', resolved_at = pg_catalog.now()
  WHERE id = p_reservation_id AND status = 'RESERVED';

  RETURN FOUND;
END;
$$;


ALTER FUNCTION "public"."refund_ai_credit"("p_reservation_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."refund_ai_credit"("p_user_id" "uuid", "p_reason" "text") RETURNS TABLE("remaining_balance" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_remaining integer;
BEGIN
  IF p_user_id IS NULL OR p_reason IS NULL OR pg_catalog.length(p_reason) < 1 OR pg_catalog.length(p_reason) > 100 THEN
    RAISE EXCEPTION 'Invalid AI credit refund parameters';
  END IF;

  UPDATE public."Credits" AS c
  SET balance = c.balance + 1,
      "updatedAt" = pg_catalog.now()
  WHERE c."userId" = p_user_id
  RETURNING c.balance INTO v_remaining;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND';
  END IF;

  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (p_user_id, 1, 'AI_REFUND:' || p_reason, pg_catalog.now());

  RETURN QUERY SELECT v_remaining;
END;
$$;


ALTER FUNCTION "public"."refund_ai_credit"("p_user_id" "uuid", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reject_recharge"("p_request_id" "text", "p_owner_id" "uuid") RETURNS TABLE("error" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE recharge_record record; actor uuid := p_owner_id;
BEGIN
  IF actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = actor AND role = 'OWNER'
  ) THEN RAISE EXCEPTION 'No autorizado: se requiere rol OWNER'; END IF;
  SELECT * INTO recharge_record FROM public."PendingRecharge"
    WHERE id = p_request_id AND status = 'PENDING' FOR UPDATE;
  IF NOT FOUND THEN error := 'RECHARGE_NOT_PENDING'; RETURN NEXT; RETURN; END IF;
  UPDATE public."PendingRecharge"
    SET status = 'REJECTED', "resolvedAt" = pg_catalog.now(), "resolvedBy" = actor
    WHERE id = p_request_id AND status = 'PENDING';
  INSERT INTO public."AuditLog" (actorId, action, details)
    VALUES (actor, 'REJECT_RECHARGE',
      'Recarga rechazada para usuario ' || recharge_record."userId");
  error := NULL; RETURN NEXT;
END;
$$;


ALTER FUNCTION "public"."reject_recharge"("p_request_id" "text", "p_owner_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."release_api_request_lease"("p_lease_key" "text", "p_request_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN
  IF p_lease_key IS NULL OR p_request_id IS NULL THEN
    RAISE EXCEPTION 'Invalid API request lease parameters';
  END IF;

  DELETE FROM private.api_request_leases
  WHERE lease_key = p_lease_key AND request_id = p_request_id;

  RETURN FOUND;
END;
$$;


ALTER FUNCTION "public"."release_api_request_lease"("p_lease_key" "text", "p_request_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text") RETURNS TABLE("remaining_balance" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_remaining integer;
BEGIN
  IF p_user_id IS NULL OR p_reason IS NULL OR pg_catalog.length(p_reason) < 1 OR pg_catalog.length(p_reason) > 100 THEN
    RAISE EXCEPTION 'Invalid AI credit reservation parameters';
  END IF;

  UPDATE public."Credits" AS c
  SET balance = c.balance - 1,
      "updatedAt" = pg_catalog.now()
  WHERE c."userId" = p_user_id AND c.balance > 0
  RETURNING c.balance INTO v_remaining;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (p_user_id, -1, p_reason, pg_catalog.now());

  RETURN QUERY SELECT v_remaining;
END;
$$;


ALTER FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text", "p_reservation_id" "uuid") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  v_remaining integer;
  v_initial_amount integer;
  v_existing private.ai_credit_reservations%ROWTYPE;
  v_stale private.ai_credit_reservations%ROWTYPE;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF p_user_id IS NULL OR p_reservation_id IS NULL
     OR p_reason IS NULL OR pg_catalog.length(p_reason) < 1 OR pg_catalog.length(p_reason) > 100 THEN
    RAISE EXCEPTION 'Invalid AI credit reservation parameters';
  END IF;

  v_initial_amount := CASE
    WHEN p_reason LIKE 'AI\_%' ESCAPE '\' THEN 10
    ELSE 1
  END;

  -- Restore abandoned reservations using the amount actually debited.
  FOR v_stale IN
    SELECT r.*
    FROM private.ai_credit_reservations AS r
    WHERE r.status = 'RESERVED'
      AND r.created_at < v_now - interval '15 minutes'
    ORDER BY r.created_at
    FOR UPDATE SKIP LOCKED
    LIMIT 50
  LOOP
    UPDATE public."Credits" AS c
    SET balance = c.balance + v_stale.reserved_amount,
        "updatedAt" = v_now
    WHERE c."userId" = v_stale.user_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND while recovering stale reservation';
    END IF;

    INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
    VALUES (v_stale.user_id, v_stale.reserved_amount,
      'AI_REFUND:STALE:' || v_stale.reason, v_now);

    UPDATE private.ai_credit_reservations
    SET status = 'REFUNDED', resolved_at = v_now
    WHERE id = v_stale.id AND status = 'RESERVED';
  END LOOP;

  INSERT INTO private.ai_credit_reservations (id, user_id, reason, status, reserved_amount)
  VALUES (p_reservation_id, p_user_id, p_reason, 'RESERVED', v_initial_amount)
  ON CONFLICT (id) DO NOTHING;

  IF NOT FOUND THEN
    SELECT * INTO v_existing
    FROM private.ai_credit_reservations
    WHERE id = p_reservation_id
    FOR UPDATE;

    IF NOT FOUND OR v_existing.user_id IS DISTINCT FROM p_user_id
       OR v_existing.reason IS DISTINCT FROM p_reason THEN
      RAISE EXCEPTION 'AI_RESERVATION_ID_CONFLICT';
    END IF;

    IF v_existing.status = 'REFUNDED' THEN
      RAISE EXCEPTION 'AI_RESERVATION_ALREADY_REFUNDED';
    END IF;

    SELECT balance INTO v_remaining
    FROM public."Credits"
    WHERE "userId" = p_user_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'CREDITS_ROW_NOT_FOUND';
    END IF;

    RETURN v_remaining;
  END IF;

  UPDATE public."Credits" AS c
  SET balance = c.balance - v_initial_amount,
      "updatedAt" = v_now
  WHERE c."userId" = p_user_id AND c.balance >= v_initial_amount
  RETURNING c.balance INTO v_remaining;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public."CreditLog" ("userId", amount, reason, timestamp)
  VALUES (p_user_id, -v_initial_amount, p_reason, v_now);

  RETURN v_remaining;
END;
$$;


ALTER FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text", "p_reservation_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public'
    AS $$
begin
  new."updatedAt" = now();
  return new;
end;
$$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_app_version"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $_$
BEGIN
  IF NEW.version !~ '^[0-9]+\.[0-9]+\.[0-9]+$' THEN RAISE EXCEPTION 'VersiÃ³n invÃ¡lida: debe ser semÃ¡ntica (ej: 1.0.0)'; END IF;
  RETURN NEW;
END; $_$;


ALTER FUNCTION "public"."validate_app_version"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_artifact_storage_path"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW."storagePath" IS NOT NULL AND (NEW."storagePath" ~ '\.\./' OR NEW."storagePath" ~ '^/' OR position(chr(92) in NEW."storagePath") > 0) THEN
    RAISE EXCEPTION 'storagePath invÃ¡lido: contiene caracteres peligrosos';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION "public"."validate_artifact_storage_path"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_memory_type"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
BEGIN
  IF NEW.type NOT IN ('PROJECT', 'USER', 'SYSTEM', 'MEMORY') THEN
    RAISE EXCEPTION 'Tipo de memoria invÃ¡lido: %', NEW.type;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."validate_memory_type"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_pending_recharge_package"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public."BillingPlan" WHERE id = NEW."packageId") THEN RAISE EXCEPTION 'packageId invÃ¡lido: %', NEW."packageId"; END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION "public"."validate_pending_recharge_package"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_project_file_path"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
  IF NEW.path ~ '\.\./' OR NEW.path ~ '^/' THEN RAISE EXCEPTION 'Path invÃ¡lido: contiene caracteres peligrosos'; END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION "public"."validate_project_file_path"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."verify_numination_worker_token"("p_token" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(
    p_token is not null
    and pg_catalog.length(p_token) = 64
    and exists (
      select 1
      from private.numination_worker_tokens t
      where t.revoked_at is null
        and t.token_hash = extensions.digest(convert_to(p_token, 'UTF8'), 'sha256')
    ),
    false
  );
$$;


ALTER FUNCTION "public"."verify_numination_worker_token"("p_token" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "private"."ai_credit_reservations" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "reason" "text" NOT NULL,
    "status" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolved_at" timestamp with time zone,
    "reserved_amount" integer DEFAULT 1 NOT NULL,
    "final_cost" integer,
    CONSTRAINT "ai_credit_reservations_reserved_amount_check" CHECK (("reserved_amount" >= 1)),
    CONSTRAINT "ai_credit_reservations_status_check" CHECK (("status" = ANY (ARRAY['RESERVED'::"text", 'COMMITTED'::"text", 'REFUNDED'::"text"])))
);


ALTER TABLE "private"."ai_credit_reservations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."api_rate_limits" (
    "rate_key" "text" NOT NULL,
    "request_count" integer NOT NULL,
    "reset_at" timestamp with time zone NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "api_rate_limits_request_count_check" CHECK (("request_count" > 0))
);


ALTER TABLE "private"."api_rate_limits" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."api_request_leases" (
    "lease_key" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "request_id" "uuid" NOT NULL,
    "acquired_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "private"."api_request_leases" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."numination_queue_dedupe" (
    "dedupe_key" "text" NOT NULL,
    "msg_id" bigint,
    "expires_at" timestamp with time zone DEFAULT ("now"() + '24:00:00'::interval) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "private"."numination_queue_dedupe" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."numination_worker_gate" (
    "singleton" boolean DEFAULT true NOT NULL,
    "max_slots" integer DEFAULT 3 NOT NULL,
    CONSTRAINT "numination_worker_gate_max_slots_check" CHECK ((("max_slots" >= 1) AND ("max_slots" <= 32))),
    CONSTRAINT "numination_worker_gate_singleton_check" CHECK ("singleton")
);


ALTER TABLE "private"."numination_worker_gate" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."numination_worker_slots" (
    "worker_id" "uuid" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "private"."numination_worker_slots" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."numination_worker_tokens" (
    "token_hash" "bytea" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "revoked_at" timestamp with time zone
);


ALTER TABLE "private"."numination_worker_tokens" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."profile_email_conflicts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "old_profile_id" "uuid" NOT NULL,
    "original_email" "text" NOT NULL,
    "new_auth_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolved_at" timestamp with time zone
);


ALTER TABLE "private"."profile_email_conflicts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."user_coder_daily_usage" (
    "user_id" "uuid" NOT NULL,
    "usage_date" "date" NOT NULL,
    "requests" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "user_coder_daily_usage_requests_check" CHECK (("requests" >= 0))
);


ALTER TABLE "private"."user_coder_daily_usage" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."user_credit_allowance_state" (
    "user_id" "uuid" NOT NULL,
    "free_grant_date" "date" DEFAULT (CURRENT_DATE - 1) NOT NULL,
    "weekly_grant_date" "date",
    "timezone_name" "text" DEFAULT 'America/Bogota'::"text" NOT NULL,
    "next_free_grant_at" timestamp with time zone
);


ALTER TABLE "private"."user_credit_allowance_state" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."AiMode" (
    "id" "text" NOT NULL,
    "label" "text" NOT NULL,
    "iconName" "text" DEFAULT 'chat_bubble_outline'::"text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "systemPrompt" "text" DEFAULT ''::"text" NOT NULL,
    "model" "text" DEFAULT 'gemini'::"text" NOT NULL,
    "requiresPro" boolean DEFAULT false NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "enabled" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."AiMode" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."AppVersion" (
    "id" "text" NOT NULL,
    "platform" "text" NOT NULL,
    "version" "text" NOT NULL,
    "mandatory" boolean DEFAULT false NOT NULL,
    "downloadUrl" "text" NOT NULL,
    "notes" "text",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "channel" "text" DEFAULT 'stable'::"text" NOT NULL,
    "build" bigint,
    "sha256" "text",
    "publishedAt" timestamp with time zone,
    "signatureUrl" "text",
    "releaseNotes" "text",
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "sizeBytes" bigint
);

ALTER TABLE ONLY "public"."AppVersion" REPLICA IDENTITY FULL;


ALTER TABLE "public"."AppVersion" OWNER TO "postgres";


COMMENT ON COLUMN "public"."AppVersion"."sizeBytes" IS 'Verified byte length of the stable release asset returned by the updater.';



CREATE TABLE IF NOT EXISTS "public"."Artifact" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "userId" "uuid" NOT NULL,
    "chatId" "text",
    "title" "text" DEFAULT 'Sin tÃ­tulo'::"text" NOT NULL,
    "language" "text" DEFAULT 'plaintext'::"text" NOT NULL,
    "content" "text" DEFAULT ''::"text" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "kind" "text" DEFAULT 'snippet'::"text" NOT NULL,
    "storagePath" "text",
    "mimeType" "text",
    "sizeBytes" bigint
);


ALTER TABLE "public"."Artifact" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."AuditLog" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "actorId" "uuid" NOT NULL,
    "action" "text" NOT NULL,
    "details" "text",
    "timestamp" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."AuditLog" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."BillingPlan" (
    "id" "text" NOT NULL,
    "title" "text" NOT NULL,
    "credits" integer NOT NULL,
    "priceusd" "text" NOT NULL,
    "pricelabel" "text" NOT NULL,
    "bestvalue" boolean DEFAULT false,
    "tier" "text",
    "tierdurationdays" integer
);


ALTER TABLE "public"."BillingPlan" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Chat" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "title" "text" DEFAULT 'Nuevo chat'::"text" NOT NULL,
    "mode" "text" DEFAULT 'chat'::"text" NOT NULL,
    "isGhost" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "projectId" "text"
);


ALTER TABLE "public"."Chat" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."CreditLog" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "amount" integer NOT NULL,
    "reason" "text" NOT NULL,
    "timestamp" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."CreditLog" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Credits" (
    "userId" "uuid" NOT NULL,
    "balance" integer DEFAULT 2000 NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."Credits" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Memory" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "projectId" "text",
    "title" "text" NOT NULL,
    "content" "text" NOT NULL,
    "type" "text" DEFAULT 'PROJECT'::"text" NOT NULL,
    "path" "text",
    "extension" "text",
    "pinned" boolean DEFAULT false NOT NULL,
    "metadata" "jsonb",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "embedding" "extensions"."vector"(384),
    "category" "text" DEFAULT 'general'::"text",
    "tags" "text"[] DEFAULT '{}'::"text"[],
    "relevance" integer DEFAULT 5,
    "source" "text" DEFAULT 'manual'::"text",
    "useCount" integer DEFAULT 0,
    "lastUsedAt" timestamp with time zone
);


ALTER TABLE "public"."Memory" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Message" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "chatId" "text" NOT NULL,
    "role" "text" NOT NULL,
    "content" "text" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "sources" "jsonb"
);


ALTER TABLE "public"."Message" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."MessageFeedback" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "userId" "uuid" NOT NULL,
    "messageId" "text" NOT NULL,
    "chatId" "text",
    "kind" "text" NOT NULL,
    "note" "text",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "MessageFeedback_kind_check" CHECK (("kind" = ANY (ARRAY['positive'::"text", 'negative'::"text"])))
);


ALTER TABLE "public"."MessageFeedback" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Notification" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "message" "text" NOT NULL,
    "read" boolean DEFAULT false NOT NULL,
    "metadata" "jsonb",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."Notification" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."PendingRecharge" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "packageId" "text" NOT NULL,
    "creditAmount" integer NOT NULL,
    "priceLabel" "text" NOT NULL,
    "referenceCode" "text" NOT NULL,
    "status" "text" DEFAULT 'PENDING'::"text" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolvedAt" timestamp with time zone,
    "resolvedBy" "uuid",
    "planTier" "text",
    "tierDurationDays" integer
);


ALTER TABLE "public"."PendingRecharge" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."Project" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "lastOpenedAt" timestamp with time zone,
    "language" "text",
    "status" "text" DEFAULT 'active'::"text",
    "tags" "jsonb" DEFAULT '[]'::"jsonb",
    "settings" "jsonb" DEFAULT '{}'::"jsonb"
);


ALTER TABLE "public"."Project" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ProjectFile" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "projectId" "text" NOT NULL,
    "parentId" "text",
    "name" "text" NOT NULL,
    "path" "text" NOT NULL,
    "isDirectory" boolean DEFAULT false NOT NULL,
    "content" "text",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."ProjectFile" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ProjectFileRevision" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "projectId" "text" NOT NULL,
    "fileId" "text",
    "path" "text" NOT NULL,
    "content" "text",
    "action" "text" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "userId" "uuid" NOT NULL,
    CONSTRAINT "ProjectFileRevision_action_check" CHECK (("action" = ANY (ARRAY['update'::"text", 'create'::"text", 'delete'::"text"])))
);


ALTER TABLE "public"."ProjectFileRevision" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ProjectPreviewSession" (
    "projectId" "text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "runtimeSessionId" "text" NOT NULL,
    "previewUrl" "text" NOT NULL,
    "status" "text" DEFAULT 'starting'::"text" NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "ProjectPreviewSession_status_check" CHECK (("status" = ANY (ARRAY['starting'::"text", 'ready'::"text", 'failed'::"text", 'stopped'::"text"])))
);


ALTER TABLE "public"."ProjectPreviewSession" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."StorageFile" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "key" "text" NOT NULL,
    "url" "text" NOT NULL,
    "token" "text" NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "size" integer NOT NULL,
    "mimeType" "text",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."StorageFile" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."UserActivity" (
    "id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "userId" "uuid" NOT NULL,
    "projectId" "text",
    "fileId" "text",
    "type" "text" NOT NULL,
    "title" "text",
    "description" "text",
    "metadata" "jsonb",
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."UserActivity" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."_migrations" (
    "id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "applied_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "duration_ms" integer NOT NULL,
    "checksum" "text" NOT NULL,
    "success" boolean DEFAULT true NOT NULL,
    "error" "text"
);


ALTER TABLE "public"."_migrations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."admin_audit_log" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "action" "text" NOT NULL,
    "level" "text" DEFAULT 'info'::"text" NOT NULL,
    "detail" "text",
    "ip" "text",
    "meta" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."admin_audit_log" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ape_errors" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "job_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "severity" "text" DEFAULT 'info'::"text" NOT NULL,
    "title" "text" NOT NULL,
    "message" "text" NOT NULL,
    "source" "text" DEFAULT 'agent'::"text" NOT NULL,
    "target_url" "text",
    "evidence" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    CONSTRAINT "ape_errors_severity_check" CHECK (("severity" = ANY (ARRAY['critical'::"text", 'high'::"text", 'medium'::"text", 'low'::"text", 'info'::"text"])))
);


ALTER TABLE "public"."ape_errors" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ape_scan_jobs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "type" "text" NOT NULL,
    "target_url" "text",
    "status" "text" DEFAULT 'queued'::"text" NOT NULL,
    "requested_by" "uuid",
    "worker_id" "text",
    "max_pages" smallint DEFAULT 0 NOT NULL,
    "findings_count" integer DEFAULT 0 NOT NULL,
    "summary" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "error" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "started_at" timestamp with time zone,
    "finished_at" timestamp with time zone,
    CONSTRAINT "ape_scan_jobs_findings_count_check" CHECK (("findings_count" >= 0)),
    CONSTRAINT "ape_scan_jobs_max_pages_check" CHECK ((("max_pages" >= 0) AND ("max_pages" <= 20))),
    CONSTRAINT "ape_scan_jobs_status_check" CHECK (("status" = ANY (ARRAY['queued'::"text", 'running'::"text", 'completed'::"text", 'failed'::"text"]))),
    CONSTRAINT "ape_scan_jobs_type_check" CHECK (("type" = ANY (ARRAY['web'::"text", 'dependencies'::"text", 'code'::"text", 'android'::"text"])))
);


ALTER TABLE "public"."ape_scan_jobs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "actor_id" "uuid",
    "action" "text" NOT NULL,
    "status" "text" DEFAULT 'ok'::"text" NOT NULL,
    "ip" "text",
    "user_agent" "text",
    "meta" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."audit_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coder_files" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "filename" "text" NOT NULL,
    "content" "text" DEFAULT ''::"text" NOT NULL,
    "language" "text",
    "size_bytes" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."coder_files" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."coder_usage_daily" (
    "user_id" "uuid" NOT NULL,
    "day" "date" NOT NULL,
    "coder_uses" integer DEFAULT 0 NOT NULL,
    "chat_uses" integer DEFAULT 0 NOT NULL,
    "image_uses" integer DEFAULT 0 NOT NULL,
    "voice_uses" integer DEFAULT 0 NOT NULL,
    "total_uses" integer DEFAULT 0 NOT NULL,
    "notified" boolean DEFAULT false NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."coder_usage_daily" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."connector_integrations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "provider" "text" NOT NULL,
    "account_email" "text",
    "access_token_encrypted" "text" NOT NULL,
    "refresh_token_encrypted" "text",
    "scopes" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "token_type" "text" DEFAULT 'Bearer'::"text" NOT NULL,
    "expires_at" timestamp with time zone,
    "connected_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    CONSTRAINT "connector_integrations_provider_check" CHECK (("provider" = ANY (ARRAY['google'::"text", 'microsoft'::"text", 'github'::"text", 'notion'::"text", 'figma'::"text", 'vercel'::"text", 'supabase'::"text", 'linear'::"text"])))
);


ALTER TABLE "public"."connector_integrations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."connector_oauth_states" (
    "state_hash" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "provider" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "consumed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "code_verifier" "text",
    CONSTRAINT "connector_oauth_states_provider_check" CHECK (("provider" = ANY (ARRAY['google'::"text", 'microsoft'::"text", 'github'::"text", 'notion'::"text", 'figma'::"text", 'vercel'::"text", 'supabase'::"text", 'linear'::"text"]))),
    CONSTRAINT "connector_oauth_states_state_hash_check" CHECK (("length"("state_hash") = 64))
);


ALTER TABLE "public"."connector_oauth_states" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."credits" (
    "user_id" "uuid" NOT NULL,
    "balance" integer DEFAULT 50 NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."credits" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "subject_id" "uuid",
    "period_id" "uuid",
    "title" "text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "max_score" numeric(8,2) DEFAULT 100 NOT NULL,
    "due_at" timestamp with time zone,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_assessments_description_check" CHECK (("char_length"("description") <= 5000)),
    CONSTRAINT "education_assessments_max_score_check" CHECK ((("max_score" > (0)::numeric) AND ("max_score" <= (1000000)::numeric))),
    CONSTRAINT "education_assessments_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'published'::"text", 'closed'::"text"]))),
    CONSTRAINT "education_assessments_title_check" CHECK ((("char_length"("btrim"("title")) >= 2) AND ("char_length"("btrim"("title")) <= 160)))
);


ALTER TABLE "public"."education_assessments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_classroom_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "student_id" "uuid" NOT NULL,
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "joined_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "removed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_classroom_members_status_check" CHECK (("status" = ANY (ARRAY['active'::"text", 'removed'::"text"])))
);


ALTER TABLE "public"."education_classroom_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_classrooms" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "teacher_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "join_code" "text" DEFAULT "upper"("substr"("replace"(("gen_random_uuid"())::"text", '-'::"text", ''::"text"), 1, 8)) NOT NULL,
    "is_archived" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_classrooms_description_check" CHECK (("char_length"("description") <= 1000)),
    CONSTRAINT "education_classrooms_join_code_format" CHECK (("join_code" ~ '^[A-F0-9]{8}$'::"text")),
    CONSTRAINT "education_classrooms_name_check" CHECK ((("char_length"("btrim"("name")) >= 2) AND ("char_length"("btrim"("name")) <= 120)))
);


ALTER TABLE "public"."education_classrooms" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_grade_history" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "grade_id" "uuid" NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "student_id" "uuid" NOT NULL,
    "actor_id" "uuid",
    "action" "text" NOT NULL,
    "previous_score" numeric(8,2),
    "new_score" numeric(8,2) NOT NULL,
    "previous_feedback" "text",
    "new_feedback" "text" DEFAULT ''::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_grade_history_action_check" CHECK (("action" = ANY (ARRAY['created'::"text", 'updated'::"text"])))
);


ALTER TABLE "public"."education_grade_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_grades" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "student_id" "uuid" NOT NULL,
    "score" numeric(8,2) NOT NULL,
    "feedback" "text" DEFAULT ''::"text" NOT NULL,
    "graded_by" "uuid" NOT NULL,
    "graded_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_grades_feedback_check" CHECK (("char_length"("feedback") <= 5000)),
    CONSTRAINT "education_grades_score_check" CHECK (("score" >= (0)::numeric))
);


ALTER TABLE "public"."education_grades" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_lesson_plans" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "teacher_id" "uuid" NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "subject_id" "uuid",
    "title" "text" NOT NULL,
    "grade_level" "text" DEFAULT ''::"text" NOT NULL,
    "duration_minutes" integer DEFAULT 50 NOT NULL,
    "objectives" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "generation_prompt" "text" DEFAULT ''::"text" NOT NULL,
    "plan_content" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "generated_by" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_lesson_plans_duration_minutes_check" CHECK ((("duration_minutes" >= 1) AND ("duration_minutes" <= 600))),
    CONSTRAINT "education_lesson_plans_generation_prompt_check" CHECK (("char_length"("generation_prompt") <= 12000)),
    CONSTRAINT "education_lesson_plans_grade_level_check" CHECK (("char_length"("grade_level") <= 80)),
    CONSTRAINT "education_lesson_plans_plan_content_check" CHECK (("jsonb_typeof"("plan_content") = 'object'::"text")),
    CONSTRAINT "education_lesson_plans_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'published'::"text", 'archived'::"text"]))),
    CONSTRAINT "education_lesson_plans_title_check" CHECK ((("char_length"("btrim"("title")) >= 2) AND ("char_length"("btrim"("title")) <= 160)))
);


ALTER TABLE "public"."education_lesson_plans" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_periods" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "starts_on" "date",
    "ends_on" "date",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_periods_check" CHECK ((("starts_on" IS NULL) OR ("ends_on" IS NULL) OR ("ends_on" >= "starts_on"))),
    CONSTRAINT "education_periods_name_check" CHECK ((("char_length"("btrim"("name")) >= 2) AND ("char_length"("btrim"("name")) <= 80))),
    CONSTRAINT "education_periods_status_check" CHECK (("status" = ANY (ARRAY['active'::"text", 'closed'::"text"])))
);


ALTER TABLE "public"."education_periods" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."education_subjects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "classroom_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "color" "text" DEFAULT '#2563eb'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "education_subjects_color_check" CHECK (("color" ~ '^#[0-9A-Fa-f]{6}$'::"text")),
    CONSTRAINT "education_subjects_description_check" CHECK (("char_length"("description") <= 1000)),
    CONSTRAINT "education_subjects_name_check" CHECK ((("char_length"("btrim"("name")) >= 2) AND ("char_length"("btrim"("name")) <= 100)))
);


ALTER TABLE "public"."education_subjects" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."email_verification_tokens" (
    "id" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "token_hash" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "used_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."email_verification_tokens" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."feature_flags" (
    "key" "text" NOT NULL,
    "enabled" boolean DEFAULT true NOT NULL,
    "value" "jsonb",
    "plans" "text"[],
    "rollout" integer DEFAULT 100 NOT NULL,
    "updated_by" "uuid",
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."feature_flags" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."git_connections" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "owner" "text" NOT NULL,
    "repo" "text" NOT NULL,
    "branch" "text" DEFAULT 'main'::"text" NOT NULL,
    "token_cipher" "text",
    "token_iv" "text",
    "token_tag" "text",
    "last_push_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."git_connections" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."location_weather_cache" (
    "cache_key" "text" NOT NULL,
    "payload" "jsonb" NOT NULL,
    "fetched_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone NOT NULL
);


ALTER TABLE "public"."location_weather_cache" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "body" "text",
    "link" "text",
    "priority" "text" DEFAULT 'normal'::"text" NOT NULL,
    "meta" "jsonb" DEFAULT '{}'::"jsonb",
    "dedupe_key" "text",
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."numination_ai_jobs" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "job_type" "text" NOT NULL,
    "payload" "jsonb" NOT NULL,
    "request_hash" "text" NOT NULL,
    "idempotency_key" "text" NOT NULL,
    "chat_id" "text",
    "project_id" "text",
    "queue_msg_id" bigint,
    "status" "text" DEFAULT 'queued'::"text" NOT NULL,
    "attempts" integer DEFAULT 0 NOT NULL,
    "result" "jsonb",
    "error_code" "text",
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "started_at" timestamp with time zone,
    "completed_at" timestamp with time zone,
    CONSTRAINT "numination_ai_jobs_attempts_check" CHECK (("attempts" >= 0)),
    CONSTRAINT "numination_ai_jobs_job_type_check" CHECK (("job_type" = ANY (ARRAY['ai.chat'::"text", 'ai.coder'::"text"]))),
    CONSTRAINT "numination_ai_jobs_status_check" CHECK (("status" = ANY (ARRAY['queued'::"text", 'processing'::"text", 'completed'::"text", 'failed'::"text", 'cancelled'::"text"])))
);


ALTER TABLE "public"."numination_ai_jobs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment_audit_logs" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid",
    "order_id" "text",
    "status" "text" NOT NULL,
    "ip" "text",
    "user_agent" "text",
    "meta" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."payment_audit_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment_idempotency" (
    "key" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone NOT NULL
);


ALTER TABLE "public"."payment_idempotency" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "paypal_order_id" "text",
    "amount" numeric(12,2) NOT NULL,
    "currency" "text" DEFAULT 'USD'::"text" NOT NULL,
    "status" "text" DEFAULT 'PENDING'::"text" NOT NULL,
    "credits_granted" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "completed_at" timestamp with time zone,
    "provider" "text" DEFAULT 'paypal'::"text" NOT NULL,
    "provider_order_id" "text",
    "provider_transaction_id" "text",
    "package_id" "text",
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "payments_provider_check" CHECK (("provider" = ANY (ARRAY['paypal'::"text", 'airtm'::"text"])))
);


ALTER TABLE "public"."payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."personas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "system_prompt" "text" DEFAULT ''::"text" NOT NULL,
    "avatar" "text" DEFAULT 'ðŸ¤–'::"text" NOT NULL,
    "color" "text" DEFAULT '#7c5cff'::"text" NOT NULL,
    "temperature" numeric(3,2) DEFAULT 0.70 NOT NULL,
    "is_default" boolean DEFAULT false NOT NULL,
    "is_active" boolean DEFAULT false NOT NULL,
    "usage_count" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."personas" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."processed_webhook_events" (
    "id" "text" NOT NULL,
    "event_type" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."processed_webhook_events" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "role" "text" DEFAULT 'USER'::"text" NOT NULL,
    "tier" "text" DEFAULT 'FREE'::"text" NOT NULL,
    "pro_expires_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT "now"() NOT NULL,
    "proExpiresAt" timestamp with time zone,
    "displayName" "text",
    "pronouns" "text",
    "avatarUrl" "text",
    "dateOfBirth" "date",
    "ageVerifiedAt" timestamp with time zone,
    "ageBannedAt" timestamp with time zone,
    "updatedAt" timestamp with time zone DEFAULT "now"(),
    "password_hash" "text",
    "auth_provider" "text" DEFAULT 'google'::"text",
    "email_verified" boolean DEFAULT true,
    "reset_token" "text",
    "reset_token_expires" timestamp with time zone,
    "last_login_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "name" "text",
    "picture" "text",
    "email_verify_token" "text",
    "email_verify_expires" timestamp with time zone,
    "verify_attempts" integer DEFAULT 0,
    "locked_until" timestamp with time zone,
    "failed_attempts" integer DEFAULT 0,
    "last_login_ip" "text",
    "auth_version" integer DEFAULT 1,
    "plan" "text" DEFAULT 'free'::"text" NOT NULL,
    "banned" boolean DEFAULT false NOT NULL,
    "suspended_until" timestamp with time zone,
    "credits" integer DEFAULT 1000,
    "last_quota_reset" timestamp with time zone DEFAULT "now"(),
    "last_ad_reward_at" timestamp with time zone,
    "age_verified" boolean DEFAULT false NOT NULL,
    CONSTRAINT "profiles_plan_check" CHECK (("plan" = ANY (ARRAY['free'::"text", 'pro'::"text", 'team'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."prompt_folders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "color" "text" DEFAULT '#7c5cff'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."prompt_folders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."rag_chunks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "doc_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "chunk_index" integer NOT NULL,
    "content" "text" NOT NULL,
    "tokens" integer,
    "embedding" "extensions"."vector"(1536),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."rag_chunks" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."rag_documents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "filename" "text" NOT NULL,
    "title" "text",
    "bytes" integer DEFAULT 0 NOT NULL,
    "pages" integer,
    "chars" integer DEFAULT 0 NOT NULL,
    "chunk_count" integer DEFAULT 0 NOT NULL,
    "embedding_model" "text",
    "extractor" "text",
    "status" "text" DEFAULT 'ready'::"text" NOT NULL,
    "error" "text",
    "meta" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."rag_documents" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referral_conversions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "referrer_id" "uuid" NOT NULL,
    "referred_id" "uuid" NOT NULL,
    "referrer_credits" integer DEFAULT 0 NOT NULL,
    "referred_credits" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."referral_conversions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referral_credit_ledger" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "delta" integer NOT NULL,
    "reason" "text" NOT NULL,
    "code" "text",
    "balance_after" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."referral_credit_ledger" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referrals" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "code" "text" NOT NULL,
    "display_name" "text",
    "email" "text",
    "clicks" integer DEFAULT 0 NOT NULL,
    "conversions" integer DEFAULT 0 NOT NULL,
    "credits_awarded" integer DEFAULT 0 NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."referrals" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."revoked_sessions" (
    "jti" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "revoked_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."revoked_sessions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."saved_prompts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "folder_id" "uuid",
    "title" "text" NOT NULL,
    "content" "text" DEFAULT ''::"text" NOT NULL,
    "description" "text",
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "usage_count" integer DEFAULT 0 NOT NULL,
    "is_favorite" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."saved_prompts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."subscriptions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "paypal_subscription_id" "text" NOT NULL,
    "status" "text" DEFAULT 'PENDING'::"text" NOT NULL,
    "current_period_end" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."subscriptions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_moderation" (
    "user_id" "uuid" NOT NULL,
    "strikes" integer DEFAULT 0 NOT NULL,
    "last_score" integer DEFAULT 0 NOT NULL,
    "total_score" integer DEFAULT 0 NOT NULL,
    "incidents" integer DEFAULT 0 NOT NULL,
    "suspended_until" timestamp with time zone,
    "banned" boolean DEFAULT false NOT NULL,
    "last_reason" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."user_moderation" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_settings" (
    "user_id" "uuid" NOT NULL,
    "theme" "text" DEFAULT 'dark'::"text" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "login_alerts_enabled" boolean DEFAULT true NOT NULL,
    "product_updates_enabled" boolean DEFAULT false NOT NULL,
    "newsletter_enabled" boolean DEFAULT false NOT NULL
);


ALTER TABLE "public"."user_settings" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."user_stats" WITH ("security_invoker"='true') AS
 SELECT "id",
    "email",
    COALESCE("plan", 'free'::"text") AS "plan",
    "created_at",
    (COALESCE(( SELECT "count"(*) AS "count"
           FROM ("public"."Message" "m"
             JOIN "public"."Chat" "c" ON (("c"."id" = "m"."chatId")))
          WHERE ("c"."userId" = "p"."id")), (0)::bigint))::integer AS "message_count",
    (COALESCE(( SELECT "count"(*) AS "count"
           FROM "public"."Chat" "c"
          WHERE ("c"."userId" = "p"."id")), (0)::bigint))::integer AS "chat_count",
    (COALESCE(( SELECT "count"(*) AS "count"
           FROM "public"."Memory" "mem"
          WHERE ("mem"."userId" = "p"."id")), (0)::bigint))::integer AS "memory_count",
    (COALESCE(( SELECT "count"(*) AS "count"
           FROM "public"."Project" "proj"
          WHERE ("proj"."userId" = "p"."id")), (0)::bigint))::integer AS "project_count",
    (COALESCE(( SELECT "count"(*) AS "count"
           FROM "public"."Project" "proj"
          WHERE (("proj"."userId" = "p"."id") AND ("proj"."status" = 'active'::"text"))), (0)::bigint))::integer AS "active_project_count"
   FROM "public"."profiles" "p";


ALTER VIEW "public"."user_stats" OWNER TO "postgres";


COMMENT ON VIEW "public"."user_stats" IS 'EstadÃ­sticas agregadas por usuario. Los mensajes se cuentan via Chat.';



CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" NOT NULL,
    "credits" integer DEFAULT 1000 NOT NULL,
    "plan" "text" DEFAULT 'free'::"text" NOT NULL,
    "last_quota_reset" timestamp with time zone DEFAULT "now"(),
    "last_ad_reward_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."users" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."web_vitals" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "session_id" "text",
    "path" "text" DEFAULT '/'::"text" NOT NULL,
    "lcp" integer,
    "fid" integer,
    "cls" numeric(6,4),
    "inp" integer,
    "ttfb" integer,
    "fcp" integer,
    "navigation_type" "text",
    "connection_type" "text",
    "device_type" "text",
    "meta" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."web_vitals" OWNER TO "postgres";


ALTER TABLE ONLY "private"."ai_credit_reservations"
    ADD CONSTRAINT "ai_credit_reservations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "private"."api_rate_limits"
    ADD CONSTRAINT "api_rate_limits_pkey" PRIMARY KEY ("rate_key");



ALTER TABLE ONLY "private"."api_request_leases"
    ADD CONSTRAINT "api_request_leases_pkey" PRIMARY KEY ("lease_key");



ALTER TABLE ONLY "private"."numination_queue_dedupe"
    ADD CONSTRAINT "numination_queue_dedupe_pkey" PRIMARY KEY ("dedupe_key");



ALTER TABLE ONLY "private"."numination_worker_gate"
    ADD CONSTRAINT "numination_worker_gate_pkey" PRIMARY KEY ("singleton");



ALTER TABLE ONLY "private"."numination_worker_slots"
    ADD CONSTRAINT "numination_worker_slots_pkey" PRIMARY KEY ("worker_id");



ALTER TABLE ONLY "private"."numination_worker_tokens"
    ADD CONSTRAINT "numination_worker_tokens_pkey" PRIMARY KEY ("token_hash");



ALTER TABLE ONLY "private"."profile_email_conflicts"
    ADD CONSTRAINT "profile_email_conflicts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "private"."user_coder_daily_usage"
    ADD CONSTRAINT "user_coder_daily_usage_pkey" PRIMARY KEY ("user_id", "usage_date");



ALTER TABLE ONLY "private"."user_credit_allowance_state"
    ADD CONSTRAINT "user_credit_allowance_state_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."AiMode"
    ADD CONSTRAINT "AiMode_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."AppVersion"
    ADD CONSTRAINT "AppVersion_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."Artifact"
    ADD CONSTRAINT "Artifact_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."AuditLog"
    ADD CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."BillingPlan"
    ADD CONSTRAINT "BillingPlan_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."Chat"
    ADD CONSTRAINT "Chat_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."CreditLog"
    ADD CONSTRAINT "CreditLog_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."Credits"
    ADD CONSTRAINT "Credits_pkey" PRIMARY KEY ("userId");



ALTER TABLE ONLY "public"."Memory"
    ADD CONSTRAINT "Memory_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."MessageFeedback"
    ADD CONSTRAINT "MessageFeedback_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."Message"
    ADD CONSTRAINT "Message_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."PendingRecharge"
    ADD CONSTRAINT "PendingRecharge_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."PendingRecharge"
    ADD CONSTRAINT "PendingRecharge_referenceCode_key" UNIQUE ("referenceCode");



ALTER TABLE ONLY "public"."ProjectFileRevision"
    ADD CONSTRAINT "ProjectFileRevision_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ProjectFile"
    ADD CONSTRAINT "ProjectFile_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ProjectPreviewSession"
    ADD CONSTRAINT "ProjectPreviewSession_pkey" PRIMARY KEY ("projectId");



ALTER TABLE ONLY "public"."Project"
    ADD CONSTRAINT "Project_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."StorageFile"
    ADD CONSTRAINT "StorageFile_key_key" UNIQUE ("key");



ALTER TABLE ONLY "public"."StorageFile"
    ADD CONSTRAINT "StorageFile_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."UserActivity"
    ADD CONSTRAINT "UserActivity_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."_migrations"
    ADD CONSTRAINT "_migrations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."admin_audit_log"
    ADD CONSTRAINT "admin_audit_log_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ape_errors"
    ADD CONSTRAINT "ape_errors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ape_scan_jobs"
    ADD CONSTRAINT "ape_scan_jobs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coder_files"
    ADD CONSTRAINT "coder_files_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."coder_files"
    ADD CONSTRAINT "coder_files_user_id_filename_key" UNIQUE ("user_id", "filename");



ALTER TABLE ONLY "public"."coder_usage_daily"
    ADD CONSTRAINT "coder_usage_daily_pkey" PRIMARY KEY ("user_id", "day");



ALTER TABLE ONLY "public"."connector_integrations"
    ADD CONSTRAINT "connector_integrations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."connector_integrations"
    ADD CONSTRAINT "connector_integrations_user_id_provider_key" UNIQUE ("user_id", "provider");



ALTER TABLE ONLY "public"."connector_oauth_states"
    ADD CONSTRAINT "connector_oauth_states_pkey" PRIMARY KEY ("state_hash");



ALTER TABLE ONLY "public"."credits"
    ADD CONSTRAINT "credits_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."education_assessments"
    ADD CONSTRAINT "education_assessments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_classroom_members"
    ADD CONSTRAINT "education_classroom_members_classroom_id_student_id_key" UNIQUE ("classroom_id", "student_id");



ALTER TABLE ONLY "public"."education_classroom_members"
    ADD CONSTRAINT "education_classroom_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_classrooms"
    ADD CONSTRAINT "education_classrooms_join_code_key" UNIQUE ("join_code");



ALTER TABLE ONLY "public"."education_classrooms"
    ADD CONSTRAINT "education_classrooms_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_grades"
    ADD CONSTRAINT "education_grades_assessment_id_student_id_key" UNIQUE ("assessment_id", "student_id");



ALTER TABLE ONLY "public"."education_grades"
    ADD CONSTRAINT "education_grades_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_lesson_plans"
    ADD CONSTRAINT "education_lesson_plans_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_periods"
    ADD CONSTRAINT "education_periods_classroom_id_name_key" UNIQUE ("classroom_id", "name");



ALTER TABLE ONLY "public"."education_periods"
    ADD CONSTRAINT "education_periods_id_classroom_id_key" UNIQUE ("id", "classroom_id");



ALTER TABLE ONLY "public"."education_periods"
    ADD CONSTRAINT "education_periods_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."education_subjects"
    ADD CONSTRAINT "education_subjects_classroom_id_name_key" UNIQUE ("classroom_id", "name");



ALTER TABLE ONLY "public"."education_subjects"
    ADD CONSTRAINT "education_subjects_id_classroom_id_key" UNIQUE ("id", "classroom_id");



ALTER TABLE ONLY "public"."education_subjects"
    ADD CONSTRAINT "education_subjects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."email_verification_tokens"
    ADD CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."email_verification_tokens"
    ADD CONSTRAINT "email_verification_tokens_token_hash_key" UNIQUE ("token_hash");



ALTER TABLE ONLY "public"."feature_flags"
    ADD CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("key");



ALTER TABLE ONLY "public"."git_connections"
    ADD CONSTRAINT "git_connections_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."git_connections"
    ADD CONSTRAINT "git_connections_user_id_owner_repo_key" UNIQUE ("user_id", "owner", "repo");



ALTER TABLE ONLY "public"."location_weather_cache"
    ADD CONSTRAINT "location_weather_cache_pkey" PRIMARY KEY ("cache_key");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."numination_ai_jobs"
    ADD CONSTRAINT "numination_ai_jobs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."numination_ai_jobs"
    ADD CONSTRAINT "numination_ai_jobs_user_id_idempotency_key_key" UNIQUE ("user_id", "idempotency_key");



ALTER TABLE ONLY "public"."payment_audit_logs"
    ADD CONSTRAINT "payment_audit_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payment_idempotency"
    ADD CONSTRAINT "payment_idempotency_pkey" PRIMARY KEY ("key");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_paypal_order_id_key" UNIQUE ("paypal_order_id");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."personas"
    ADD CONSTRAINT "personas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."processed_webhook_events"
    ADD CONSTRAINT "processed_webhook_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."prompt_folders"
    ADD CONSTRAINT "prompt_folders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rag_chunks"
    ADD CONSTRAINT "rag_chunks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rag_documents"
    ADD CONSTRAINT "rag_documents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referral_conversions"
    ADD CONSTRAINT "referral_conversions_code_referred_id_key" UNIQUE ("code", "referred_id");



ALTER TABLE ONLY "public"."referral_conversions"
    ADD CONSTRAINT "referral_conversions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referral_credit_ledger"
    ADD CONSTRAINT "referral_credit_ledger_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."revoked_sessions"
    ADD CONSTRAINT "revoked_sessions_pkey" PRIMARY KEY ("jti");



ALTER TABLE ONLY "public"."saved_prompts"
    ADD CONSTRAINT "saved_prompts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_paypal_subscription_id_key" UNIQUE ("paypal_subscription_id");



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."user_moderation"
    ADD CONSTRAINT "user_moderation_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."user_settings"
    ADD CONSTRAINT "user_settings_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."web_vitals"
    ADD CONSTRAINT "web_vitals_pkey" PRIMARY KEY ("id");



CREATE INDEX "ai_credit_reservations_user_created_idx" ON "private"."ai_credit_reservations" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "api_rate_limits_reset_at_idx" ON "private"."api_rate_limits" USING "btree" ("reset_at");



CREATE INDEX "api_request_leases_expires_at_idx" ON "private"."api_request_leases" USING "btree" ("expires_at");



CREATE INDEX "api_request_leases_user_id_idx" ON "private"."api_request_leases" USING "btree" ("user_id");



CREATE INDEX "numination_worker_slots_expiry_idx" ON "private"."numination_worker_slots" USING "btree" ("expires_at");



CREATE INDEX "AppVersion_platform_idx" ON "public"."AppVersion" USING "btree" ("platform");



CREATE INDEX "Artifact_chatId_idx" ON "public"."Artifact" USING "btree" ("chatId");



CREATE INDEX "Artifact_userId_idx" ON "public"."Artifact" USING "btree" ("userId");



CREATE INDEX "AuditLog_actorId_idx" ON "public"."AuditLog" USING "btree" ("actorId");



CREATE INDEX "AuditLog_actorId_timestamp_idx" ON "public"."AuditLog" USING "btree" ("actorId", "timestamp" DESC);



CREATE INDEX "AuditLog_timestamp_idx" ON "public"."AuditLog" USING "btree" ("timestamp");



CREATE INDEX "Chat_projectId_idx" ON "public"."Chat" USING "btree" ("projectId");



CREATE INDEX "Chat_userId_idx" ON "public"."Chat" USING "btree" ("userId");



CREATE INDEX "CreditLog_userId_idx" ON "public"."CreditLog" USING "btree" ("userId");



CREATE INDEX "CreditLog_userId_timestamp_idx" ON "public"."CreditLog" USING "btree" ("userId", "timestamp" DESC);



CREATE INDEX "Memory_embedding_hnsw_idx" ON "public"."Memory" USING "hnsw" ("embedding" "extensions"."vector_cosine_ops");



CREATE INDEX "Memory_projectId_idx" ON "public"."Memory" USING "btree" ("projectId");



CREATE INDEX "Memory_userId_idx" ON "public"."Memory" USING "btree" ("userId");



CREATE INDEX "Memory_userId_projectId_idx" ON "public"."Memory" USING "btree" ("userId", "projectId");



CREATE INDEX "Memory_userId_updatedAt_idx" ON "public"."Memory" USING "btree" ("userId", "updatedAt" DESC);



CREATE INDEX "MessageFeedback_chatId_idx" ON "public"."MessageFeedback" USING "btree" ("chatId");



CREATE INDEX "MessageFeedback_messageId_idx" ON "public"."MessageFeedback" USING "btree" ("messageId");



CREATE INDEX "MessageFeedback_userId_idx" ON "public"."MessageFeedback" USING "btree" ("userId");



CREATE INDEX "Message_chatId_createdAt_idx" ON "public"."Message" USING "btree" ("chatId", "createdAt");



CREATE INDEX "Message_chatId_idx" ON "public"."Message" USING "btree" ("chatId");



CREATE INDEX "Notification_userId_createdAt_idx" ON "public"."Notification" USING "btree" ("userId", "createdAt" DESC);



CREATE INDEX "Notification_userId_idx" ON "public"."Notification" USING "btree" ("userId");



CREATE INDEX "Notification_userId_read_idx" ON "public"."Notification" USING "btree" ("userId", "read");



CREATE INDEX "PendingRecharge_status_idx" ON "public"."PendingRecharge" USING "btree" ("status");



CREATE INDEX "PendingRecharge_userId_idx" ON "public"."PendingRecharge" USING "btree" ("userId");



CREATE INDEX "ProjectFileRevision_projectId_idx" ON "public"."ProjectFileRevision" USING "btree" ("projectId", "createdAt" DESC);



CREATE INDEX "ProjectFileRevision_userId_idx" ON "public"."ProjectFileRevision" USING "btree" ("userId");



CREATE INDEX "ProjectFile_parentId_idx" ON "public"."ProjectFile" USING "btree" ("parentId");



CREATE INDEX "ProjectFile_projectId_idx" ON "public"."ProjectFile" USING "btree" ("projectId");



CREATE INDEX "ProjectFile_projectId_path_idx" ON "public"."ProjectFile" USING "btree" ("projectId", "path");



CREATE UNIQUE INDEX "ProjectFile_projectId_path_unique" ON "public"."ProjectFile" USING "btree" ("projectId", "path");



CREATE INDEX "ProjectPreviewSession_userId_idx" ON "public"."ProjectPreviewSession" USING "btree" ("userId");



CREATE INDEX "Project_userId_idx" ON "public"."Project" USING "btree" ("userId");



CREATE INDEX "Project_userId_updatedAt_idx" ON "public"."Project" USING "btree" ("userId", "updatedAt" DESC);



CREATE INDEX "StorageFile_userId_idx" ON "public"."StorageFile" USING "btree" ("userId");



CREATE INDEX "UserActivity_fileId_idx" ON "public"."UserActivity" USING "btree" ("fileId");



CREATE INDEX "UserActivity_projectId_createdAt_idx" ON "public"."UserActivity" USING "btree" ("projectId", "createdAt" DESC);



CREATE INDEX "UserActivity_projectId_idx" ON "public"."UserActivity" USING "btree" ("projectId");



CREATE INDEX "UserActivity_userId_createdAt_idx" ON "public"."UserActivity" USING "btree" ("userId", "createdAt" DESC);



CREATE INDEX "UserActivity_userId_idx" ON "public"."UserActivity" USING "btree" ("userId");



CREATE INDEX "admin_audit_log_created_idx" ON "public"."admin_audit_log" USING "btree" ("created_at" DESC);



CREATE INDEX "ape_errors_created_idx" ON "public"."ape_errors" USING "btree" ("created_at" DESC);



CREATE INDEX "ape_errors_job_idx" ON "public"."ape_errors" USING "btree" ("job_id");



CREATE INDEX "ape_errors_severity_idx" ON "public"."ape_errors" USING "btree" ("severity", "created_at" DESC);



CREATE INDEX "ape_scan_jobs_created_idx" ON "public"."ape_scan_jobs" USING "btree" ("created_at" DESC);



CREATE INDEX "ape_scan_jobs_queue_idx" ON "public"."ape_scan_jobs" USING "btree" ("status", "created_at");



CREATE INDEX "appversion_platform_channel_idx" ON "public"."AppVersion" USING "btree" ("platform", "channel");



CREATE INDEX "artifact_user_idx" ON "public"."Artifact" USING "btree" ("userId", "createdAt" DESC);



CREATE INDEX "audit_logs_action_idx" ON "public"."audit_logs" USING "btree" ("action", "created_at" DESC);



CREATE INDEX "audit_logs_created_idx" ON "public"."audit_logs" USING "btree" ("created_at" DESC);



CREATE INDEX "audit_logs_user_idx" ON "public"."audit_logs" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "chats_title_trgm_idx" ON "public"."Chat" USING "gin" ("title" "extensions"."gin_trgm_ops");



CREATE INDEX "chats_user_ghost_idx" ON "public"."Chat" USING "btree" ("userId", "isGhost");



CREATE INDEX "chats_user_updated_idx" ON "public"."Chat" USING "btree" ("userId", "updatedAt" DESC);



CREATE INDEX "coder_files_user_updated_idx" ON "public"."coder_files" USING "btree" ("user_id", "updated_at" DESC);



CREATE INDEX "coder_usage_day_idx" ON "public"."coder_usage_daily" USING "btree" ("day" DESC, "coder_uses" DESC);



CREATE INDEX "connector_integrations_user_idx" ON "public"."connector_integrations" USING "btree" ("user_id");



CREATE INDEX "connector_oauth_states_expiry_idx" ON "public"."connector_oauth_states" USING "btree" ("expires_at");



CREATE INDEX "connector_oauth_states_user_provider_idx" ON "public"."connector_oauth_states" USING "btree" ("user_id", "provider");



CREATE INDEX "education_assessments_class_status_idx" ON "public"."education_assessments" USING "btree" ("classroom_id", "status", "due_at");



CREATE INDEX "education_assessments_period_classroom_fk_idx" ON "public"."education_assessments" USING "btree" ("period_id", "classroom_id");



CREATE INDEX "education_assessments_subject_classroom_fk_idx" ON "public"."education_assessments" USING "btree" ("subject_id", "classroom_id");



CREATE INDEX "education_classrooms_teacher_idx" ON "public"."education_classrooms" USING "btree" ("teacher_id", "updated_at" DESC);



CREATE INDEX "education_grade_history_actor_fk_idx" ON "public"."education_grade_history" USING "btree" ("actor_id");



CREATE INDEX "education_grade_history_assessment_fk_idx" ON "public"."education_grade_history" USING "btree" ("assessment_id");



CREATE INDEX "education_grade_history_classroom_fk_idx" ON "public"."education_grade_history" USING "btree" ("classroom_id");



CREATE INDEX "education_grade_history_grade_fk_idx" ON "public"."education_grade_history" USING "btree" ("grade_id");



CREATE INDEX "education_grade_history_student_idx" ON "public"."education_grade_history" USING "btree" ("student_id", "created_at" DESC);



CREATE INDEX "education_grades_graded_by_fk_idx" ON "public"."education_grades" USING "btree" ("graded_by");



CREATE INDEX "education_grades_student_idx" ON "public"."education_grades" USING "btree" ("student_id", "graded_at" DESC);



CREATE INDEX "education_lessons_class_status_idx" ON "public"."education_lesson_plans" USING "btree" ("classroom_id", "status", "updated_at" DESC);



CREATE INDEX "education_lessons_subject_classroom_fk_idx" ON "public"."education_lesson_plans" USING "btree" ("subject_id", "classroom_id");



CREATE INDEX "education_lessons_teacher_idx" ON "public"."education_lesson_plans" USING "btree" ("teacher_id", "updated_at" DESC);



CREATE INDEX "education_members_classroom_idx" ON "public"."education_classroom_members" USING "btree" ("classroom_id", "status");



CREATE INDEX "education_members_student_idx" ON "public"."education_classroom_members" USING "btree" ("student_id", "status");



CREATE INDEX "education_periods_classroom_idx" ON "public"."education_periods" USING "btree" ("classroom_id", "starts_on");



CREATE INDEX "education_subjects_classroom_idx" ON "public"."education_subjects" USING "btree" ("classroom_id", "name");



CREATE INDEX "email_verify_user_idx" ON "public"."email_verification_tokens" USING "btree" ("user_id");



CREATE INDEX "idx_message_sources_gin" ON "public"."Message" USING "gin" ("sources") WHERE ("sources" IS NOT NULL);



CREATE INDEX "idx_profiles_plan" ON "public"."profiles" USING "btree" ("plan");



CREATE INDEX "idx_project_tags_gin" ON "public"."Project" USING "gin" ("tags");



CREATE INDEX "location_weather_cache_expires_at_idx" ON "public"."location_weather_cache" USING "btree" ("expires_at");



CREATE INDEX "memories_category_idx" ON "public"."Memory" USING "btree" ("userId", "category") WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memories_content_trgm_idx" ON "public"."Memory" USING "gin" ("content" "extensions"."gin_trgm_ops");



CREATE INDEX "memories_tags_idx" ON "public"."Memory" USING "gin" ("tags");



CREATE INDEX "memories_title_trgm_idx" ON "public"."Memory" USING "gin" ("title" "extensions"."gin_trgm_ops");



CREATE INDEX "memories_user_pinned_idx" ON "public"."Memory" USING "btree" ("userId", "pinned" DESC) WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memories_user_type_updated_idx" ON "public"."Memory" USING "btree" ("userId", "type", "updatedAt" DESC);



CREATE INDEX "memory_last_used_idx" ON "public"."Memory" USING "btree" ("userId", "lastUsedAt" DESC NULLS LAST) WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memory_relevance_idx" ON "public"."Memory" USING "btree" ("userId", "relevance" DESC) WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memory_tags_gin_idx" ON "public"."Memory" USING "gin" ("tags") WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memory_user_category_idx" ON "public"."Memory" USING "btree" ("userId", "category") WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "memory_user_pinned_idx" ON "public"."Memory" USING "btree" ("userId", "pinned" DESC, "createdAt" DESC) WHERE ("type" = 'MEMORY'::"text");



CREATE INDEX "message_chat_id_idx" ON "public"."Message" USING "btree" ("chatId", "createdAt");



CREATE INDEX "messages_chat_created_idx" ON "public"."Message" USING "btree" ("chatId", "createdAt");



CREATE INDEX "messages_content_trgm_idx" ON "public"."Message" USING "gin" ("content" "extensions"."gin_trgm_ops");



CREATE INDEX "migrations_applied_at_idx" ON "public"."_migrations" USING "btree" ("applied_at" DESC);



CREATE INDEX "notifications_dedupe_idx" ON "public"."notifications" USING "btree" ("user_id", "dedupe_key", "created_at" DESC);



CREATE INDEX "notifications_user_created_idx" ON "public"."notifications" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "notifications_user_unread_idx" ON "public"."notifications" USING "btree" ("user_id") WHERE ("read_at" IS NULL);



CREATE UNIQUE INDEX "numination_ai_jobs_active_chat_idx" ON "public"."numination_ai_jobs" USING "btree" ("user_id", "chat_id") WHERE (("job_type" = 'ai.chat'::"text") AND ("chat_id" IS NOT NULL) AND ("status" = ANY (ARRAY['queued'::"text", 'processing'::"text"])));



CREATE UNIQUE INDEX "numination_ai_jobs_active_project_idx" ON "public"."numination_ai_jobs" USING "btree" ("user_id", "project_id") WHERE (("job_type" = 'ai.coder'::"text") AND ("project_id" IS NOT NULL) AND ("status" = ANY (ARRAY['queued'::"text", 'processing'::"text"])));



CREATE INDEX "numination_ai_jobs_status_created_idx" ON "public"."numination_ai_jobs" USING "btree" ("status", "created_at");



CREATE INDEX "numination_ai_jobs_terminal_completed_idx" ON "public"."numination_ai_jobs" USING "btree" ("completed_at") WHERE ("status" = ANY (ARRAY['completed'::"text", 'failed'::"text", 'cancelled'::"text"]));



CREATE INDEX "numination_ai_jobs_user_created_idx" ON "public"."numination_ai_jobs" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "payment_audit_logs_order_idx" ON "public"."payment_audit_logs" USING "btree" ("order_id");



CREATE INDEX "payment_audit_logs_user_idx" ON "public"."payment_audit_logs" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "payment_idempotency_expires_idx" ON "public"."payment_idempotency" USING "btree" ("expires_at");



CREATE INDEX "payments_package_id_idx" ON "public"."payments" USING "btree" ("package_id");



CREATE UNIQUE INDEX "payments_provider_order_unique" ON "public"."payments" USING "btree" ("provider", "provider_order_id") WHERE ("provider_order_id" IS NOT NULL);



CREATE UNIQUE INDEX "payments_provider_transaction_unique" ON "public"."payments" USING "btree" ("provider", "provider_transaction_id") WHERE ("provider_transaction_id" IS NOT NULL);



CREATE INDEX "payments_user_id_idx" ON "public"."payments" USING "btree" ("user_id");



CREATE UNIQUE INDEX "personas_active_idx" ON "public"."personas" USING "btree" ("user_id") WHERE ("is_active" = true);



CREATE INDEX "personas_user_idx" ON "public"."personas" USING "btree" ("user_id", "updated_at" DESC);



CREATE UNIQUE INDEX "personas_user_name_idx" ON "public"."personas" USING "btree" ("user_id", "lower"("name"));



CREATE INDEX "profiles_auth_provider_idx" ON "public"."profiles" USING "btree" ("auth_provider");



CREATE UNIQUE INDEX "profiles_email_lower_idx" ON "public"."profiles" USING "btree" ("lower"("email"));



CREATE INDEX "profiles_email_verify_token_idx" ON "public"."profiles" USING "btree" ("email_verify_token") WHERE ("email_verify_token" IS NOT NULL);



CREATE INDEX "profiles_reset_token_idx" ON "public"."profiles" USING "btree" ("reset_token") WHERE ("reset_token" IS NOT NULL);



CREATE INDEX "profiles_role_idx" ON "public"."profiles" USING "btree" ("role");



CREATE INDEX "profiles_tier_proExpiresAt_idx" ON "public"."profiles" USING "btree" ("tier", "proExpiresAt");



CREATE INDEX "prompt_folders_user_idx" ON "public"."prompt_folders" USING "btree" ("user_id", "name");



CREATE INDEX "rag_chunks_content_idx" ON "public"."rag_chunks" USING "gin" ("to_tsvector"('"spanish"'::"regconfig", "content"));



CREATE INDEX "rag_chunks_user_doc_idx" ON "public"."rag_chunks" USING "btree" ("user_id", "doc_id");



CREATE INDEX "rag_documents_user_idx" ON "public"."rag_documents" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "referral_ledger_user_idx" ON "public"."referral_credit_ledger" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "referrals_user_idx" ON "public"."referrals" USING "btree" ("user_id");



CREATE INDEX "revoked_sessions_expires_idx" ON "public"."revoked_sessions" USING "btree" ("expires_at");



CREATE INDEX "revoked_sessions_user_idx" ON "public"."revoked_sessions" USING "btree" ("user_id");



CREATE INDEX "saved_prompts_folder_idx" ON "public"."saved_prompts" USING "btree" ("user_id", "folder_id");



CREATE INDEX "saved_prompts_user_idx" ON "public"."saved_prompts" USING "btree" ("user_id", "updated_at" DESC);



CREATE INDEX "subscriptions_status_idx" ON "public"."subscriptions" USING "btree" ("status");



CREATE INDEX "user_moderation_banned_idx" ON "public"."user_moderation" USING "btree" ("banned", "strikes" DESC);



CREATE INDEX "web_vitals_created_idx" ON "public"."web_vitals" USING "btree" ("created_at" DESC);



CREATE INDEX "web_vitals_path_idx" ON "public"."web_vitals" USING "btree" ("path", "created_at" DESC);



CREATE OR REPLACE TRIGGER "credits_set_updated_at" BEFORE UPDATE ON "public"."Credits" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "education_assessments_max_score_guard" BEFORE UPDATE OF "max_score" ON "public"."education_assessments" FOR EACH ROW EXECUTE FUNCTION "public"."education_prevent_invalid_max_score"();



CREATE OR REPLACE TRIGGER "education_assessments_updated_at" BEFORE UPDATE ON "public"."education_assessments" FOR EACH ROW EXECUTE FUNCTION "public"."education_set_updated_at"();



CREATE OR REPLACE TRIGGER "education_classrooms_updated_at" BEFORE UPDATE ON "public"."education_classrooms" FOR EACH ROW EXECUTE FUNCTION "public"."education_set_updated_at"();



CREATE OR REPLACE TRIGGER "education_grades_history" AFTER INSERT OR UPDATE ON "public"."education_grades" FOR EACH ROW EXECUTE FUNCTION "public"."education_log_grade_change"();



CREATE OR REPLACE TRIGGER "education_grades_validate" BEFORE INSERT OR UPDATE ON "public"."education_grades" FOR EACH ROW EXECUTE FUNCTION "public"."education_validate_grade"();



CREATE OR REPLACE TRIGGER "education_lesson_plans_updated_at" BEFORE UPDATE ON "public"."education_lesson_plans" FOR EACH ROW EXECUTE FUNCTION "public"."education_set_updated_at"();



CREATE OR REPLACE TRIGGER "education_periods_updated_at" BEFORE UPDATE ON "public"."education_periods" FOR EACH ROW EXECUTE FUNCTION "public"."education_set_updated_at"();



CREATE OR REPLACE TRIGGER "education_subjects_updated_at" BEFORE UPDATE ON "public"."education_subjects" FOR EACH ROW EXECUTE FUNCTION "public"."education_set_updated_at"();



CREATE OR REPLACE TRIGGER "mark_plan_credit_grant" AFTER INSERT OR UPDATE OF "tier", "proExpiresAt", "pro_expires_at" ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "private"."mark_plan_credit_grant"();



CREATE OR REPLACE TRIGGER "memory_set_updated_at" BEFORE UPDATE ON "public"."Memory" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "profiles_protect_privileged_columns" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."protect_profile_privileged_columns"();



CREATE OR REPLACE TRIGGER "project_file_set_updated_at" BEFORE UPDATE ON "public"."ProjectFile" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "project_set_updated_at" BEFORE UPDATE ON "public"."Project" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "validate_app_version_trigger" BEFORE INSERT OR UPDATE ON "public"."AppVersion" FOR EACH ROW EXECUTE FUNCTION "public"."validate_app_version"();



CREATE OR REPLACE TRIGGER "validate_artifact_storage_path_trigger" BEFORE INSERT OR UPDATE ON "public"."Artifact" FOR EACH ROW EXECUTE FUNCTION "public"."validate_artifact_storage_path"();



CREATE OR REPLACE TRIGGER "validate_memory_type_trigger" BEFORE INSERT OR UPDATE ON "public"."Memory" FOR EACH ROW EXECUTE FUNCTION "public"."validate_memory_type"();



CREATE OR REPLACE TRIGGER "validate_pending_recharge_package_trigger" BEFORE INSERT OR UPDATE ON "public"."PendingRecharge" FOR EACH ROW EXECUTE FUNCTION "public"."validate_pending_recharge_package"();



CREATE OR REPLACE TRIGGER "validate_project_file_path_trigger" BEFORE INSERT OR UPDATE ON "public"."ProjectFile" FOR EACH ROW EXECUTE FUNCTION "public"."validate_project_file_path"();



ALTER TABLE ONLY "private"."ai_credit_reservations"
    ADD CONSTRAINT "ai_credit_reservations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "private"."api_request_leases"
    ADD CONSTRAINT "api_request_leases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "private"."user_coder_daily_usage"
    ADD CONSTRAINT "user_coder_daily_usage_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "private"."user_credit_allowance_state"
    ADD CONSTRAINT "user_credit_allowance_state_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Artifact"
    ADD CONSTRAINT "Artifact_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "public"."Chat"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."Artifact"
    ADD CONSTRAINT "Artifact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."AuditLog"
    ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Chat"
    ADD CONSTRAINT "Chat_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."Chat"
    ADD CONSTRAINT "Chat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."CreditLog"
    ADD CONSTRAINT "CreditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Credits"
    ADD CONSTRAINT "Credits_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Memory"
    ADD CONSTRAINT "Memory_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."Memory"
    ADD CONSTRAINT "Memory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."MessageFeedback"
    ADD CONSTRAINT "MessageFeedback_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "public"."Chat"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."MessageFeedback"
    ADD CONSTRAINT "MessageFeedback_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "public"."Message"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."MessageFeedback"
    ADD CONSTRAINT "MessageFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Message"
    ADD CONSTRAINT "Message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "public"."Chat"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Notification"
    ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."PendingRecharge"
    ADD CONSTRAINT "PendingRecharge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ProjectFileRevision"
    ADD CONSTRAINT "ProjectFileRevision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ProjectFileRevision"
    ADD CONSTRAINT "ProjectFileRevision_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ProjectFile"
    ADD CONSTRAINT "ProjectFile_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ProjectPreviewSession"
    ADD CONSTRAINT "ProjectPreviewSession_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ProjectPreviewSession"
    ADD CONSTRAINT "ProjectPreviewSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."Project"
    ADD CONSTRAINT "Project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."StorageFile"
    ADD CONSTRAINT "StorageFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."UserActivity"
    ADD CONSTRAINT "UserActivity_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."UserActivity"
    ADD CONSTRAINT "UserActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ape_errors"
    ADD CONSTRAINT "ape_errors_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."ape_scan_jobs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ape_scan_jobs"
    ADD CONSTRAINT "ape_scan_jobs_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."connector_integrations"
    ADD CONSTRAINT "connector_integrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."connector_oauth_states"
    ADD CONSTRAINT "connector_oauth_states_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."credits"
    ADD CONSTRAINT "credits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_assessments"
    ADD CONSTRAINT "education_assessments_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_assessments"
    ADD CONSTRAINT "education_assessments_period_id_classroom_id_fkey" FOREIGN KEY ("period_id", "classroom_id") REFERENCES "public"."education_periods"("id", "classroom_id") ON DELETE SET NULL ("period_id");



ALTER TABLE ONLY "public"."education_assessments"
    ADD CONSTRAINT "education_assessments_subject_id_classroom_id_fkey" FOREIGN KEY ("subject_id", "classroom_id") REFERENCES "public"."education_subjects"("id", "classroom_id") ON DELETE SET NULL ("subject_id");



ALTER TABLE ONLY "public"."education_classroom_members"
    ADD CONSTRAINT "education_classroom_members_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_classroom_members"
    ADD CONSTRAINT "education_classroom_members_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_classrooms"
    ADD CONSTRAINT "education_classrooms_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."education_assessments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "public"."education_grades"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grade_history"
    ADD CONSTRAINT "education_grade_history_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grades"
    ADD CONSTRAINT "education_grades_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."education_assessments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_grades"
    ADD CONSTRAINT "education_grades_graded_by_fkey" FOREIGN KEY ("graded_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."education_grades"
    ADD CONSTRAINT "education_grades_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_lesson_plans"
    ADD CONSTRAINT "education_lesson_plans_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_lesson_plans"
    ADD CONSTRAINT "education_lesson_plans_subject_id_classroom_id_fkey" FOREIGN KEY ("subject_id", "classroom_id") REFERENCES "public"."education_subjects"("id", "classroom_id") ON DELETE SET NULL ("subject_id");



ALTER TABLE ONLY "public"."education_lesson_plans"
    ADD CONSTRAINT "education_lesson_plans_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_periods"
    ADD CONSTRAINT "education_periods_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."education_subjects"
    ADD CONSTRAINT "education_subjects_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "public"."education_classrooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."numination_ai_jobs"
    ADD CONSTRAINT "numination_ai_jobs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "public"."BillingPlan"("id");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."rag_chunks"
    ADD CONSTRAINT "rag_chunks_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "public"."rag_documents"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."saved_prompts"
    ADD CONSTRAINT "saved_prompts_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "public"."prompt_folders"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE "private"."numination_queue_dedupe" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."AiMode" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."AppVersion" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Artifact" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."AuditLog" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "Backend service role manages preview sessions" ON "public"."ProjectPreviewSession" TO "service_role" USING (true) WITH CHECK (true);



ALTER TABLE "public"."BillingPlan" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Chat" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."CreditLog" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Credits" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Memory" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Message" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."MessageFeedback" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Notification" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."PendingRecharge" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."Project" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."ProjectFile" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."ProjectFileRevision" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."ProjectPreviewSession" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."StorageFile" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."UserActivity" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."_migrations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."admin_audit_log" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "ai_modes_read_enabled" ON "public"."AiMode" FOR SELECT TO "authenticated" USING (("enabled" = true));



ALTER TABLE "public"."ape_errors" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."ape_scan_jobs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "ape_server_only_errors" ON "public"."ape_errors" TO "service_role" USING (true) WITH CHECK (true);



CREATE POLICY "ape_server_only_jobs" ON "public"."ape_scan_jobs" TO "service_role" USING (true) WITH CHECK (true);



CREATE POLICY "app_version_select_all" ON "public"."AppVersion" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "app_version_select_anon" ON "public"."AppVersion" FOR SELECT TO "anon" USING (true);



CREATE POLICY "app_version_select_authenticated" ON "public"."AppVersion" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "artifact_delete_own" ON "public"."Artifact" FOR DELETE TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "artifact_insert_own" ON "public"."Artifact" FOR INSERT TO "authenticated" WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "artifact_select_own" ON "public"."Artifact" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "artifacts_all_own" ON "public"."Artifact" TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "audit_log_select_owner" ON "public"."AuditLog" FOR SELECT TO "authenticated" USING ((("actorId" = ( SELECT "auth"."uid"() AS "uid")) OR (( SELECT "profiles"."role"
   FROM "public"."profiles"
  WHERE ("profiles"."id" = ( SELECT "auth"."uid"() AS "uid"))) = 'OWNER'::"text")));



ALTER TABLE "public"."audit_logs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "billing_plan_select_owner" ON "public"."BillingPlan" FOR SELECT TO "authenticated" USING ((( SELECT "profiles"."role"
   FROM "public"."profiles"
  WHERE ("profiles"."id" = ( SELECT "auth"."uid"() AS "uid"))) = 'OWNER'::"text"));



CREATE POLICY "chat_insert_own" ON "public"."Chat" FOR INSERT TO "authenticated" WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "chat_select_own" ON "public"."Chat" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "chats_all_own" ON "public"."Chat" TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."coder_files" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."coder_usage_daily" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."connector_integrations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."connector_oauth_states" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "credit_log_select_own" ON "public"."CreditLog" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."credits" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "credits_select_own" ON "public"."Credits" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "deny_client_access" ON "public"."MessageFeedback" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."ProjectFileRevision" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."_migrations" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."admin_audit_log" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."audit_logs" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."coder_files" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."coder_usage_daily" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."connector_integrations" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."connector_oauth_states" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."credits" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."email_verification_tokens" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."feature_flags" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."git_connections" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."notifications" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."payment_audit_logs" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."payment_idempotency" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."payments" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."personas" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."processed_webhook_events" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."prompt_folders" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."rag_chunks" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."rag_documents" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."referral_conversions" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."referral_credit_ledger" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."referrals" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."revoked_sessions" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."saved_prompts" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."subscriptions" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."user_moderation" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



CREATE POLICY "deny_client_access" ON "public"."web_vitals" AS RESTRICTIVE TO "authenticated", "anon" USING (false) WITH CHECK (false);



ALTER TABLE "public"."education_assessments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_assessments_delete" ON "public"."education_assessments" FOR DELETE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_assessments_insert" ON "public"."education_assessments" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_assessments_select" ON "public"."education_assessments" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (( SELECT "private"."education_is_classroom_teacher"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher") OR (("status" = ANY (ARRAY['published'::"text", 'closed'::"text"])) AND ( SELECT "private"."education_is_active_member"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_active_member")))));



CREATE POLICY "education_assessments_update" ON "public"."education_assessments" FOR UPDATE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")) WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_assessments"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



ALTER TABLE "public"."education_classroom_members" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."education_classrooms" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_classrooms_delete" ON "public"."education_classrooms" FOR DELETE TO "authenticated" USING ((( SELECT "private"."education_is_age_eligible"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_age_eligible") AND ("teacher_id" = ( SELECT "auth"."uid"() AS "uid"))));



CREATE POLICY "education_classrooms_insert" ON "public"."education_classrooms" FOR INSERT TO "authenticated" WITH CHECK ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND ("teacher_id" = ( SELECT "auth"."uid"() AS "uid"))));



CREATE POLICY "education_classrooms_select" ON "public"."education_classrooms" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."education_is_active_member"("education_classrooms"."id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_active_member"))));



CREATE POLICY "education_classrooms_update" ON "public"."education_classrooms" FOR UPDATE TO "authenticated" USING ((( SELECT "private"."education_is_age_eligible"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_age_eligible") AND ("teacher_id" = ( SELECT "auth"."uid"() AS "uid")))) WITH CHECK ((( SELECT "private"."education_is_age_eligible"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_age_eligible") AND ("teacher_id" = ( SELECT "auth"."uid"() AS "uid"))));



ALTER TABLE "public"."education_grade_history" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_grade_history_select" ON "public"."education_grade_history" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (("student_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."education_is_classroom_teacher"("education_grade_history"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))));



ALTER TABLE "public"."education_grades" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_grades_delete" ON "public"."education_grades" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."education_assessments" "a"
  WHERE (("a"."id" = "education_grades"."assessment_id") AND ( SELECT "private"."education_is_classroom_teacher"("a"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")))));



CREATE POLICY "education_grades_insert" ON "public"."education_grades" FOR INSERT TO "authenticated" WITH CHECK ((("graded_by" = ( SELECT "auth"."uid"() AS "uid")) AND (EXISTS ( SELECT 1
   FROM "public"."education_assessments" "a"
  WHERE (("a"."id" = "education_grades"."assessment_id") AND ( SELECT "private"."education_is_classroom_teacher"("a"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))))));



CREATE POLICY "education_grades_select" ON "public"."education_grades" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND ((EXISTS ( SELECT 1
   FROM "public"."education_assessments" "a"
  WHERE (("a"."id" = "education_grades"."assessment_id") AND ( SELECT "private"."education_is_classroom_teacher"("a"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")))) OR ("student_id" = ( SELECT "auth"."uid"() AS "uid")))));



CREATE POLICY "education_grades_update" ON "public"."education_grades" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."education_assessments" "a"
  WHERE (("a"."id" = "education_grades"."assessment_id") AND ( SELECT "private"."education_is_classroom_teacher"("a"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))))) WITH CHECK ((("graded_by" = ( SELECT "auth"."uid"() AS "uid")) AND (EXISTS ( SELECT 1
   FROM "public"."education_assessments" "a"
  WHERE (("a"."id" = "education_grades"."assessment_id") AND ( SELECT "private"."education_is_classroom_teacher"("a"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))))));



ALTER TABLE "public"."education_lesson_plans" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_lessons_delete" ON "public"."education_lesson_plans" FOR DELETE TO "authenticated" USING ((("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."education_is_classroom_teacher"("education_lesson_plans"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")));



CREATE POLICY "education_lessons_insert" ON "public"."education_lesson_plans" FOR INSERT TO "authenticated" WITH CHECK ((("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."education_is_classroom_teacher"("education_lesson_plans"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")));



CREATE POLICY "education_lessons_select" ON "public"."education_lesson_plans" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) OR (("status" = 'published'::"text") AND ( SELECT "private"."education_is_active_member"("education_lesson_plans"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_active_member")))));



CREATE POLICY "education_lessons_update" ON "public"."education_lesson_plans" FOR UPDATE TO "authenticated" USING ((("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."education_is_classroom_teacher"("education_lesson_plans"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))) WITH CHECK ((("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."education_is_classroom_teacher"("education_lesson_plans"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")));



CREATE POLICY "education_members_select" ON "public"."education_classroom_members" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (("student_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."education_is_classroom_teacher"("education_classroom_members"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"))));



CREATE POLICY "education_members_teacher_delete" ON "public"."education_classroom_members" FOR DELETE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_classroom_members"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_members_teacher_insert" ON "public"."education_classroom_members" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_classroom_members"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_members_teacher_update" ON "public"."education_classroom_members" FOR UPDATE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_classroom_members"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")) WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_classroom_members"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



ALTER TABLE "public"."education_periods" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_periods_delete" ON "public"."education_periods" FOR DELETE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_periods_insert" ON "public"."education_periods" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_periods_select" ON "public"."education_periods" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (( SELECT "private"."education_is_classroom_teacher"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher") OR ( SELECT "private"."education_is_active_member"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_active_member"))));



CREATE POLICY "education_periods_update" ON "public"."education_periods" FOR UPDATE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")) WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_periods"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



ALTER TABLE "public"."education_subjects" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "education_subjects_delete" ON "public"."education_subjects" FOR DELETE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_subjects_insert" ON "public"."education_subjects" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



CREATE POLICY "education_subjects_select" ON "public"."education_subjects" FOR SELECT TO "authenticated" USING ((( SELECT "private"."education_is_pro"(( SELECT "auth"."uid"() AS "uid")) AS "education_is_pro") AND (( SELECT "private"."education_is_classroom_teacher"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher") OR ( SELECT "private"."education_is_active_member"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_active_member"))));



CREATE POLICY "education_subjects_update" ON "public"."education_subjects" FOR UPDATE TO "authenticated" USING (( SELECT "private"."education_is_classroom_teacher"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher")) WITH CHECK (( SELECT "private"."education_is_classroom_teacher"("education_subjects"."classroom_id", ( SELECT "auth"."uid"() AS "uid")) AS "education_is_classroom_teacher"));



ALTER TABLE "public"."email_verification_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."feature_flags" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."git_connections" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."location_weather_cache" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "memory_all_own" ON "public"."Memory" TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "memory_insert_own" ON "public"."Memory" FOR INSERT TO "authenticated" WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "memory_select_own" ON "public"."Memory" FOR SELECT TO "authenticated" USING ((("userId" = ( SELECT "auth"."uid"() AS "uid")) OR (( SELECT "profiles"."role"
   FROM "public"."profiles"
  WHERE ("profiles"."id" = ( SELECT "auth"."uid"() AS "uid"))) = 'OWNER'::"text")));



CREATE POLICY "message_insert_own" ON "public"."Message" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."Chat" "c"
  WHERE (("c"."id" = "Message"."chatId") AND ("c"."userId" = ( SELECT "auth"."uid"() AS "uid"))))));



CREATE POLICY "message_select_own" ON "public"."Message" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."Chat" "c"
  WHERE (("c"."id" = "Message"."chatId") AND ("c"."userId" = ( SELECT "auth"."uid"() AS "uid"))))));



CREATE POLICY "messages_all_own" ON "public"."Message" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."Chat" "c"
  WHERE (("c"."id" = "Message"."chatId") AND ("c"."userId" = ( SELECT "auth"."uid"() AS "uid")))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."Chat" "c"
  WHERE (("c"."id" = "Message"."chatId") AND ("c"."userId" = ( SELECT "auth"."uid"() AS "uid"))))));



CREATE POLICY "notification_insert_own" ON "public"."Notification" FOR INSERT TO "authenticated" WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notification_select_own" ON "public"."Notification" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notification_update_own" ON "public"."Notification" FOR UPDATE TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "notifications_select_own" ON "public"."Notification" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notifications_update_own" ON "public"."Notification" FOR UPDATE TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."numination_ai_jobs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."payment_audit_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."payment_idempotency" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."payments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "pending_recharges_select_own" ON "public"."PendingRecharge" FOR SELECT TO "authenticated" USING ((("userId" = ( SELECT "auth"."uid"() AS "uid")) OR (( SELECT "profiles"."role"
   FROM "public"."profiles"
  WHERE ("profiles"."id" = ( SELECT "auth"."uid"() AS "uid"))) = 'OWNER'::"text")));



ALTER TABLE "public"."personas" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."processed_webhook_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles_select_own" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "profiles_update_own" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "project_files_all_own" ON "public"."ProjectFile" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."Project" "p"
  WHERE (("p"."id" = "ProjectFile"."projectId") AND ("p"."userId" = ( SELECT "auth"."uid"() AS "uid")))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."Project" "p"
  WHERE (("p"."id" = "ProjectFile"."projectId") AND ("p"."userId" = ( SELECT "auth"."uid"() AS "uid"))))));



CREATE POLICY "projects_all_own" ON "public"."Project" TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."prompt_folders" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."rag_chunks" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."rag_documents" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referral_conversions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referral_credit_ledger" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referrals" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."revoked_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."saved_prompts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "storage_files_select_own" ON "public"."StorageFile" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."subscriptions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "user_activity_insert_own" ON "public"."UserActivity" FOR INSERT TO "authenticated" WITH CHECK (("userId" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "user_activity_select_own" ON "public"."UserActivity" FOR SELECT TO "authenticated" USING (("userId" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."user_moderation" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_settings" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "user_settings_insert_own" ON "public"."user_settings" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "user_settings_select_own" ON "public"."user_settings" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "user_settings_update_own" ON "public"."user_settings" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "users can read own profile" ON "public"."profiles" FOR SELECT TO "authenticated" USING ((( SELECT "auth"."uid"() AS "uid") = "id"));



ALTER TABLE "public"."web_vitals" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT USAGE ON SCHEMA "private" TO "authenticated";



REVOKE ALL ON FUNCTION "private"."education_is_active_member"("p_classroom_id" "uuid", "p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."education_is_active_member"("p_classroom_id" "uuid", "p_user_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."education_is_age_eligible"("p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."education_is_age_eligible"("p_user_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."education_is_classroom_teacher"("p_classroom_id" "uuid", "p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."education_is_classroom_teacher"("p_classroom_id" "uuid", "p_user_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."education_is_pro"("p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."education_is_pro"("p_user_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."mark_plan_credit_grant"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."acquire_api_request_lease"("p_lease_key" "text", "p_user_id" "uuid", "p_request_id" "uuid", "p_lease_seconds" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."acquire_api_request_lease"("p_lease_key" "text", "p_user_id" "uuid", "p_request_id" "uuid", "p_lease_seconds" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."adjust_credits"("p_owner_id" "uuid", "p_user_id" "uuid", "p_amount" integer, "p_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."adjust_credits"("p_owner_id" "uuid", "p_user_id" "uuid", "p_amount" integer, "p_reason" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid", "p_timezone" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."apply_credit_allowance"("p_user_id" "uuid", "p_timezone" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."approve_recharge"("p_request_id" "text", "p_owner_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."approve_recharge"("p_request_id" "text", "p_owner_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."assert_owner"("p_owner_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assert_owner"("p_owner_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."charge_ai_credit_to_cost"("p_reservation_id" "uuid", "p_total_cost" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."charge_ai_credit_to_cost"("p_reservation_id" "uuid", "p_total_cost" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_email_exists"("p_email" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_email_exists"("p_email" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."commit_ai_credit"("p_reservation_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."commit_ai_credit"("p_reservation_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."consume_api_rate_limit"("p_key" "text", "p_limit" integer, "p_window_seconds" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."consume_api_rate_limit"("p_key" "text", "p_limit" integer, "p_window_seconds" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."consume_credit"("p_user_id" "uuid") FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."consume_free_coder_request"("p_user_id" "uuid", "p_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."consume_free_coder_request"("p_user_id" "uuid", "p_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."education_has_pro"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_has_pro"() TO "service_role";
GRANT ALL ON FUNCTION "public"."education_has_pro"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."education_join_classroom"("p_join_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_join_classroom"("p_join_code" "text") TO "service_role";
GRANT ALL ON FUNCTION "public"."education_join_classroom"("p_join_code" "text") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."education_log_grade_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_log_grade_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."education_prevent_invalid_max_score"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_prevent_invalid_max_score"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."education_set_updated_at"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_set_updated_at"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."education_validate_grade"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."education_validate_grade"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."fulfill_verified_payment"("p_provider" "text", "p_provider_order_id" "text", "p_event_id" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."fulfill_verified_payment"("p_provider" "text", "p_provider_order_id" "text", "p_event_id" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_credit_reset_info"("p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_credit_reset_info"("p_user_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_new_user"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."match_memories"("query_embedding" "extensions"."vector", "match_threshold" double precision, "match_count" integer, "filter_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."match_memories"("query_embedding" "extensions"."vector", "match_threshold" double precision, "match_count" integer, "filter_user_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_ack_job"("p_msg_id" bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_ack_job"("p_msg_id" bigint) TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_claim_jobs"("p_qty" integer, "p_visibility_seconds" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_claim_jobs"("p_qty" integer, "p_visibility_seconds" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_cleanup_queue_retention"("p_retention_days" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_cleanup_queue_retention"("p_retention_days" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_dead_letter_job"("p_msg_id" bigint, "p_message" "jsonb", "p_failure_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_dead_letter_job"("p_msg_id" bigint, "p_message" "jsonb", "p_failure_code" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_enqueue_ai_job"("p_job_id" "uuid", "p_user_id" "uuid", "p_job_type" "text", "p_payload" "jsonb", "p_idempotency_key" "text", "p_chat_id" "text", "p_project_id" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_enqueue_ai_job"("p_job_id" "uuid", "p_user_id" "uuid", "p_job_type" "text", "p_payload" "jsonb", "p_idempotency_key" "text", "p_chat_id" "text", "p_project_id" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_enqueue_job"("p_job_type" "text", "p_payload" "jsonb", "p_dedupe_key" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_enqueue_job"("p_job_type" "text", "p_payload" "jsonb", "p_dedupe_key" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_finish_ai_job"("p_job_id" "uuid", "p_reservation_id" "uuid", "p_result" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_finish_ai_job"("p_job_id" "uuid", "p_reservation_id" "uuid", "p_result" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_queue_metrics"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_queue_metrics"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_retry_job"("p_msg_id" bigint, "p_delay_seconds" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_retry_job"("p_msg_id" bigint, "p_delay_seconds" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_worker_acquire_slot"("p_worker_id" "uuid", "p_lease_seconds" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_worker_acquire_slot"("p_worker_id" "uuid", "p_lease_seconds" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."numination_worker_release_slot"("p_worker_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."numination_worker_release_slot"("p_worker_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."protect_profile_privileged_columns"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."refund_ai_credit"("p_reservation_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."refund_ai_credit"("p_reservation_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."refund_ai_credit"("p_user_id" "uuid", "p_reason" "text") FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."reject_recharge"("p_request_id" "text", "p_owner_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reject_recharge"("p_request_id" "text", "p_owner_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."release_api_request_lease"("p_lease_key" "text", "p_request_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."release_api_request_lease"("p_lease_key" "text", "p_request_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text") FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text", "p_reservation_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reserve_ai_credit"("p_user_id" "uuid", "p_reason" "text", "p_reservation_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_updated_at"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."validate_app_version"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_app_version"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."validate_artifact_storage_path"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_artifact_storage_path"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."validate_memory_type"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_memory_type"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."validate_pending_recharge_package"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_pending_recharge_package"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."validate_project_file_path"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_project_file_path"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."verify_numination_worker_token"("p_token" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."verify_numination_worker_token"("p_token" "text") TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."AiMode" TO "authenticated";
GRANT ALL ON TABLE "public"."AiMode" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."AppVersion" TO "authenticated";
GRANT ALL ON TABLE "public"."AppVersion" TO "service_role";
GRANT SELECT ON TABLE "public"."AppVersion" TO "anon";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Artifact" TO "authenticated";
GRANT ALL ON TABLE "public"."Artifact" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."AuditLog" TO "authenticated";
GRANT ALL ON TABLE "public"."AuditLog" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."BillingPlan" TO "authenticated";
GRANT ALL ON TABLE "public"."BillingPlan" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Chat" TO "authenticated";
GRANT ALL ON TABLE "public"."Chat" TO "service_role";



GRANT ALL ON TABLE "public"."CreditLog" TO "service_role";
GRANT SELECT ON TABLE "public"."CreditLog" TO "authenticated";



GRANT ALL ON TABLE "public"."Credits" TO "service_role";
GRANT SELECT ON TABLE "public"."Credits" TO "authenticated";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Memory" TO "authenticated";
GRANT ALL ON TABLE "public"."Memory" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Message" TO "authenticated";
GRANT ALL ON TABLE "public"."Message" TO "service_role";



GRANT ALL ON TABLE "public"."MessageFeedback" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Notification" TO "authenticated";
GRANT ALL ON TABLE "public"."Notification" TO "service_role";



GRANT SELECT,MAINTAIN ON TABLE "public"."PendingRecharge" TO "authenticated";
GRANT ALL ON TABLE "public"."PendingRecharge" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."Project" TO "authenticated";
GRANT ALL ON TABLE "public"."Project" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."ProjectFile" TO "authenticated";
GRANT ALL ON TABLE "public"."ProjectFile" TO "service_role";



GRANT ALL ON TABLE "public"."ProjectFileRevision" TO "service_role";



GRANT ALL ON TABLE "public"."ProjectPreviewSession" TO "service_role";



GRANT SELECT,MAINTAIN ON TABLE "public"."StorageFile" TO "authenticated";
GRANT ALL ON TABLE "public"."StorageFile" TO "service_role";



GRANT SELECT,INSERT,DELETE,MAINTAIN,UPDATE ON TABLE "public"."UserActivity" TO "authenticated";
GRANT ALL ON TABLE "public"."UserActivity" TO "service_role";



GRANT ALL ON TABLE "public"."_migrations" TO "service_role";



GRANT ALL ON TABLE "public"."admin_audit_log" TO "service_role";



GRANT ALL ON TABLE "public"."ape_errors" TO "service_role";



GRANT ALL ON TABLE "public"."ape_scan_jobs" TO "service_role";



GRANT ALL ON TABLE "public"."audit_logs" TO "service_role";



GRANT ALL ON TABLE "public"."coder_files" TO "service_role";



GRANT ALL ON TABLE "public"."coder_usage_daily" TO "service_role";



GRANT ALL ON TABLE "public"."connector_integrations" TO "service_role";



GRANT ALL ON TABLE "public"."connector_oauth_states" TO "service_role";



GRANT ALL ON TABLE "public"."credits" TO "service_role";



GRANT ALL ON TABLE "public"."education_assessments" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_assessments" TO "authenticated";



GRANT ALL ON TABLE "public"."education_classroom_members" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_classroom_members" TO "authenticated";



GRANT ALL ON TABLE "public"."education_classrooms" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_classrooms" TO "authenticated";



GRANT ALL ON TABLE "public"."education_grade_history" TO "service_role";
GRANT SELECT ON TABLE "public"."education_grade_history" TO "authenticated";



GRANT ALL ON TABLE "public"."education_grades" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_grades" TO "authenticated";



GRANT ALL ON TABLE "public"."education_lesson_plans" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_lesson_plans" TO "authenticated";



GRANT ALL ON TABLE "public"."education_periods" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_periods" TO "authenticated";



GRANT ALL ON TABLE "public"."education_subjects" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."education_subjects" TO "authenticated";



GRANT ALL ON TABLE "public"."email_verification_tokens" TO "service_role";



GRANT ALL ON TABLE "public"."feature_flags" TO "service_role";



GRANT ALL ON TABLE "public"."git_connections" TO "service_role";



GRANT ALL ON TABLE "public"."location_weather_cache" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."numination_ai_jobs" TO "service_role";



GRANT ALL ON TABLE "public"."payment_audit_logs" TO "service_role";



GRANT ALL ON TABLE "public"."payment_idempotency" TO "service_role";



GRANT ALL ON TABLE "public"."payments" TO "service_role";



GRANT ALL ON TABLE "public"."personas" TO "service_role";



GRANT ALL ON TABLE "public"."processed_webhook_events" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "service_role";
GRANT SELECT ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("displayName") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("pronouns") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("avatarUrl") ON TABLE "public"."profiles" TO "authenticated";



GRANT ALL ON TABLE "public"."prompt_folders" TO "service_role";



GRANT ALL ON TABLE "public"."rag_chunks" TO "service_role";



GRANT ALL ON TABLE "public"."rag_documents" TO "service_role";



GRANT ALL ON TABLE "public"."referral_conversions" TO "service_role";



GRANT ALL ON TABLE "public"."referral_credit_ledger" TO "service_role";



GRANT ALL ON TABLE "public"."referrals" TO "service_role";



GRANT ALL ON TABLE "public"."revoked_sessions" TO "service_role";



GRANT ALL ON TABLE "public"."saved_prompts" TO "service_role";



GRANT ALL ON TABLE "public"."subscriptions" TO "service_role";



GRANT ALL ON TABLE "public"."user_moderation" TO "service_role";



GRANT ALL ON TABLE "public"."user_settings" TO "service_role";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."user_settings" TO "authenticated";



GRANT ALL ON TABLE "public"."user_stats" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "service_role";



GRANT ALL ON TABLE "public"."web_vitals" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







