[![Netlify Status](https://api.netlify.com/api/v1/badges/6d693c97-23d2-4f7a-8096-8f92e1099b7e/deploy-status)](https://app.netlify.com/projects/venushotyoga/deploys)
[![Build](https://github.com/mmatokovic/venushotyoga/actions/workflows/build.yml/badge.svg)](https://github.com/mmatokovic/venushotyoga/actions/workflows/build.yml)

# Venus Hot Yoga

Website of [Venus Hot Yoga](https://venushotyoga.hr), built with [Hugo](https://gohugo.io/) and [Tailwind CSS](https://tailwindcss.com/), hosted on [Netlify](https://www.netlify.com/) and edited with [Decap CMS](https://decapcms.org/).

## Development

```sh
pnpm install
hugo server
```

Build exactly like CI and Netlify do:

```sh
hugo --gc --minify --panicOnWarning
```

Quality checks use Hugo's pinned release and `gotmplfmt` 0.5.0, Markdown lint and CSpell with English and Croatian dictionaries. Run `pnpm lint:markdown`, `pnpm lint:spelling`, and `gotmplfmt -l layouts` locally. The CSpell configuration distinguishes accepted yoga vocabulary and names from file-specific legacy copy exceptions; new editorial changes should be checked rather than adding new exceptions indiscriminately.

For browser checks after building, run:

```sh
pnpm exec playwright install --with-deps chromium
pnpm test:browser
pnpm test:lighthouse
LHCI_FORM_FACTOR=desktop pnpm test:lighthouse
```

The browser suite uses a local static server and mocks form submissions; no real bookings, analytics consent or CMS login requests are made. Lighthouse uses three runs per language and form factor, a median performance floor of 85 (target 90+), and accessibility, best-practices and SEO floors of 95. Reports are retained as CI artifacts. Local scores are not a guarantee of production performance.

The enforced CSP restricts plugin objects, base URLs and embedding. The remaining policy is report-only until an authorized editor can exercise Decap/Netlify Identity login and editing on a preview, and analytics consent, embedded maps/video and hosted form delivery can be verified. No production service is tested by sending real data.

See [CLAUDE.md](CLAUDE.md) for how the site is put together.

## Branches

`main` is the only long-lived branch and is deployed to production. It is protected: changes arrive through short-lived branches opened as pull requests, which get a Netlify deploy preview and must pass the `build` check. Pull requests are squash-merged and their branches deleted.

## License

[Apache License 2.0](LICENSE)

## Author

[Mislav Matoković](https://github.com/mmatokovic)
