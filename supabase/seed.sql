-- Minimal development seed. No real users, emails, payments, or secrets.

insert into public."BillingPlan" (
  id,
  title,
  credits,
  priceusd,
  pricelabel,
  bestvalue,
  tier,
  tierdurationdays
)
values (
  'dev_starter',
  'Development Starter',
  100,
  '0.00',
  'Free (development)',
  false,
  null,
  null
)
on conflict (id) do nothing;

insert into public.feature_flags (
  key,
  enabled,
  value,
  plans,
  rollout
)
values (
  'dev_mode',
  true,
  '{"environment":"development"}'::jsonb,
  array['developer'],
  100
)
on conflict (key) do nothing;
