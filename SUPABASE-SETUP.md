# Connect CareLink to Supabase

1. At supabase.com create a free account, then **New project** (name: carelink). Save the database password somewhere safe.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and click **Run**.
3. For testing only: **Authentication > Sign In / Providers > Email**, turn **Confirm email** off. Turn it back on before launch.
4. Click **Connect** (top of the project) and copy the **Project URL** and **publishable key**.
5. In the `carelink` app folder create a file named `.env.local`:

       EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
       EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key

   Never put the **secret** or **service_role** key in the app.
6. Run:

       npx expo install @supabase/supabase-js @react-native-async-storage/async-storage
       npx expo start --tunnel -c

7. Sign up in the app, then check **Authentication > Users** and **Table Editor > profiles**.
