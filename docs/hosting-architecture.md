# NextHorizon hosting

- Cloudflare Pages serves the public website from `public/` on the branded domain.
- The Pages `_redirects` file keeps the public URL on the branded domain and proxies `/api/*` to the Render web service.
- Render remains the Node/Express API and data aggregation origin.
- Requests arriving at the Render `.onrender.com` hostname for `/api/*` must be served by Express; only non-API page requests should redirect to the branded public website.
- The public frontend starts its API requests after rendering, so Render cold-start time is experienced as data loading inside NextHorizon rather than a Render interstitial.
