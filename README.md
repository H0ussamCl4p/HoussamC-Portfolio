# Houssam Choubik · Portfolio

Source for [houssamc-portfolio.vercel.app](https://houssamc-portfolio.vercel.app), my personal site.

Built with Next.js and Once UI, deployed on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Content lives in `src/resources/content.tsx`.

## Writing and Substack

The `/writing` page lists posts from my Substack feed. The list is fetched when Vercel builds the site, so new posts show up after the next build.

A GitHub Action (`.github/workflows/substack-sync.yml`) rebuilds the site every 3 hours by calling a Vercel deploy hook, stored in the `VERCEL_DEPLOY_HOOK` repository secret. A new post is live within about 3 hours.

To publish a post right away:

```bash
gh workflow run substack-sync.yml
```

If the hook ever changes, create a new one in Vercel (Settings → Git → Deploy Hooks, branch `main`) and update the secret with `gh secret set VERCEL_DEPLOY_HOOK`.

## Contact

[GitHub](https://github.com/H0ussamCl4p) · [LinkedIn](https://www.linkedin.com/in/houssam-choubik-5b4ba3316/)
