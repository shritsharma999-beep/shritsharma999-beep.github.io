# Clay Vibes by Tavishi

Storefront source and GitHub Pages deployment.

## Deploy

The GitHub Actions workflow at .github/workflows/deploy-pages.yml builds and publishes the main branch to https://shritsharma999-beep.github.io.

Set the repository Pages source to GitHub Actions. Add Actions secrets named VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_ADMIN_EMAIL. Set Supabase APP_ORIGIN to https://shritsharma999-beep.github.io for guest checkout and order-status requests. Keep .env.local private.
