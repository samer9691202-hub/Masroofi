CREATE TABLE public.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 40),
  kind text NOT NULL DEFAULT 'cash' CHECK (kind IN ('cash','bank','debit_card','credit_card','wallet','savings','other')),
  opening_balance numeric(14,2) NOT NULL DEFAULT 0 CHECK (opening_balance BETWEEN -999999999 AND 999999999),
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, name),
  UNIQUE (id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.accounts TO authenticated;
GRANT ALL ON public.accounts TO service_role;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can select accounts" ON public.accounts FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners can insert accounts" ON public.accounts FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can update accounts" ON public.accounts FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can delete accounts" ON public.accounts FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('expense','income')),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 40),
  icon text NOT NULL DEFAULT 'tag' CHECK (char_length(icon) BETWEEN 1 AND 40),
  slug text CHECK (slug IS NULL OR char_length(slug) BETWEEN 1 AND 40),
  hidden boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 1000,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind, name),
  UNIQUE (id, user_id, kind)
);
CREATE UNIQUE INDEX categories_user_kind_slug_idx ON public.categories (user_id, kind, slug) WHERE slug IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can select categories" ON public.categories FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can update categories" ON public.categories FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can delete categories" ON public.categories FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('expense','income','transfer')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  account_id uuid NOT NULL,
  to_account_id uuid,
  category_id uuid,
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 200),
  occurred_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  legacy_source text,
  legacy_id uuid,
  CONSTRAINT transactions_shape_check CHECK (
    (kind = 'transfer' AND to_account_id IS NOT NULL AND to_account_id <> account_id AND category_id IS NULL)
    OR (kind IN ('expense','income') AND to_account_id IS NULL AND category_id IS NOT NULL)
  ),
  CONSTRAINT transactions_account_fk FOREIGN KEY (account_id, user_id) REFERENCES public.accounts (id, user_id) ON DELETE RESTRICT,
  CONSTRAINT transactions_to_account_fk FOREIGN KEY (to_account_id, user_id) REFERENCES public.accounts (id, user_id) ON DELETE RESTRICT,
  CONSTRAINT transactions_category_fk FOREIGN KEY (category_id, user_id, kind) REFERENCES public.categories (id, user_id, kind) ON DELETE RESTRICT,
  CONSTRAINT transactions_legacy_unique UNIQUE (legacy_source, legacy_id)
);
CREATE INDEX transactions_user_date_idx ON public.transactions (user_id, occurred_on DESC, created_at DESC);
CREATE INDEX transactions_account_idx ON public.transactions (account_id);
CREATE INDEX transactions_to_account_idx ON public.transactions (to_account_id) WHERE to_account_id IS NOT NULL;
CREATE INDEX transactions_category_idx ON public.transactions (category_id) WHERE category_id IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can select transactions" ON public.transactions FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners can insert transactions" ON public.transactions FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can update transactions" ON public.transactions FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners can delete transactions" ON public.transactions FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

-- Balance of each account: opening balance, plus income and transfers in, minus expenses and transfers out.
CREATE VIEW public.account_balances WITH (security_invoker = true) AS
SELECT
  a.id AS account_id,
  a.user_id,
  (a.opening_balance
    + COALESCE((SELECT sum(CASE WHEN t.kind = 'income' THEN t.amount ELSE -t.amount END)
                FROM public.transactions t WHERE t.account_id = a.id), 0)
    + COALESCE((SELECT sum(t.amount) FROM public.transactions t WHERE t.to_account_id = a.id), 0)
  )::numeric(16,2) AS balance
FROM public.accounts a;
GRANT SELECT ON public.account_balances TO authenticated;
GRANT SELECT ON public.account_balances TO service_role;

-- Gives a user their starting account and default categories, once. Runs with the caller's own
-- rights, so row-level security stops anyone seeding rows for another user.
CREATE FUNCTION public.seed_user_defaults(_uid uuid DEFAULT auth.uid())
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'not signed in';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.accounts WHERE user_id = _uid) THEN
    INSERT INTO public.accounts (user_id, name, kind) VALUES (_uid, 'نقدي', 'cash')
    ON CONFLICT DO NOTHING;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categories WHERE user_id = _uid) THEN
    INSERT INTO public.categories (user_id, kind, slug, name, icon, sort_order) VALUES
      (_uid, 'expense', 'home', 'السكن والإيجار', 'home', 1),
      (_uid, 'expense', 'food', 'الطعام والمطاعم', 'utensils', 2),
      (_uid, 'expense', 'groceries', 'البقالة', 'shopping-basket', 3),
      (_uid, 'expense', 'transport', 'المواصلات', 'bus', 4),
      (_uid, 'expense', 'fuel', 'الوقود', 'fuel', 5),
      (_uid, 'expense', 'shopping', 'التسوق', 'shopping-bag', 6),
      (_uid, 'expense', 'health', 'الصحة', 'heart-pulse', 7),
      (_uid, 'expense', 'education', 'التعليم', 'graduation-cap', 8),
      (_uid, 'expense', 'bills', 'الفواتير', 'receipt-text', 9),
      (_uid, 'expense', 'subscriptions', 'الاشتراكات', 'repeat', 10),
      (_uid, 'expense', 'fun', 'الترفيه', 'clapperboard', 11),
      (_uid, 'expense', 'travel', 'السفر', 'plane', 12),
      (_uid, 'expense', 'family', 'العائلة', 'users', 13),
      (_uid, 'expense', 'gifts', 'الهدايا', 'gift', 14),
      (_uid, 'expense', 'other', 'أخرى', 'tag', 15),
      (_uid, 'income', 'salary', 'راتب', 'banknote', 1),
      (_uid, 'income', 'bonus', 'مكافأة', 'award', 2),
      (_uid, 'income', 'overtime', 'عمل إضافي', 'briefcase', 3),
      (_uid, 'income', 'profit', 'أرباح', 'trending-up', 4),
      (_uid, 'income', 'other_income', 'دخل آخر', 'circle-plus', 5)
    ON CONFLICT DO NOTHING;
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.seed_user_defaults(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.seed_user_defaults(uuid) TO authenticated, service_role;

-- One-time copy of the existing records into the unified list. The old tables stay as they are.
DO $$
DECLARE u uuid;
BEGIN
  FOR u IN SELECT user_id FROM public.expenses UNION SELECT user_id FROM public.incomes UNION SELECT user_id FROM public.budgets LOOP
    PERFORM public.seed_user_defaults(u);
  END LOOP;
END $$;

INSERT INTO public.transactions (user_id, kind, amount, account_id, category_id, note, occurred_on, created_at, legacy_source, legacy_id)
SELECT e.user_id, 'expense', e.amount, a.id, c.id, e.note, e.spent_on, e.created_at, 'expenses', e.id
FROM public.expenses e
JOIN LATERAL (SELECT id FROM public.accounts WHERE user_id = e.user_id ORDER BY created_at, id LIMIT 1) a ON true
JOIN public.categories c ON c.user_id = e.user_id AND c.kind = 'expense'
  AND c.slug = CASE WHEN e.category IN ('food','transport','shopping','bills','health','fun','home') THEN e.category ELSE 'other' END
ON CONFLICT (legacy_source, legacy_id) DO NOTHING;

INSERT INTO public.transactions (user_id, kind, amount, account_id, category_id, note, occurred_on, created_at, legacy_source, legacy_id)
SELECT i.user_id, 'income', i.amount, a.id, c.id, i.note, i.received_on, i.created_at, 'incomes', i.id
FROM public.incomes i
JOIN LATERAL (SELECT id FROM public.accounts WHERE user_id = i.user_id ORDER BY created_at, id LIMIT 1) a ON true
JOIN public.categories c ON c.user_id = i.user_id AND c.kind = 'income' AND c.slug = 'other_income'
ON CONFLICT (legacy_source, legacy_id) DO NOTHING;

UPDATE public.budgets b SET category = c.id::text
FROM public.categories c
WHERE c.user_id = b.user_id AND c.kind = 'expense' AND c.slug = b.category;

COMMENT ON TABLE public.expenses IS 'DEPRECATED: replaced by transactions (kind = expense). Kept as a backup of the records copied on migration.';
COMMENT ON TABLE public.incomes IS 'DEPRECATED: replaced by transactions (kind = income). Kept as a backup of the records copied on migration.';