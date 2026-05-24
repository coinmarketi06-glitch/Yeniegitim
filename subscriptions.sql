-- subscriptions tablosu oluşturma ve politikaları

create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  plan_id text not null, -- 'monthly', 'semi_annual', 'annual'
  status text not null,  -- 'active', 'cancelled', 'past_due', 'pending'
  start_date timestamp with time zone default timezone('utc'::text, now()) not null,
  end_date timestamp with time zone,
  iyzico_subscription_reference text,
  iyzico_token text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS politikaları
alter table public.subscriptions enable row level security;

create policy "Users can view own subscription"
  on public.subscriptions for select
  using ( auth.uid() = user_id );

-- API / Service Role için tam yetki (İyzico callback burayı güncelleyecek)
create policy "Service role can manage subscriptions"
  on public.subscriptions for all
  using ( true )
  with check ( true );
