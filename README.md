# Zindadil Portfolio Maker (Vercel)
1. Create a NEW Upstash Redis database.
2. Upload this folder's contents to a GitHub repo (keep the `api` folder).
3. vercel.com, Add New, Project, import the repo. Framework preset: Other.
4. Add environment variables: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, ADMIN_KEY (long random text). Deploy.
5. Site: https://yourapp.vercel.app, admin: /admin.html, portfolios: /?u=name or /name
Change env variables later? Redeploy.
