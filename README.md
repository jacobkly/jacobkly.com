# jacobkly.com

My portfolio: experience, projects and resume. Built with Astro and served from my home server.

**[jacobkly.com](https://jacobkly.com)**

![The home page: my name in heavy type, one line on what I do, and the start of the experience section](.github/screenshot.png)

## How it works

- **Static.** Astro builds plain HTML. Every page reads fully without JavaScript; the motion is a layer on top.
- **One content file.** Every word and number comes from [`src/content/site.ts`](src/content/site.ts), and each number has a source and a date.
- **One tokens file.** Every colour, size and duration lives in [`src/styles/tokens.css`](src/styles/tokens.css).
- **Checked in the build.** The build fails on a type error, a colour pair below WCAG AA, a dead link, a missing title or share image, and on leftover placeholder text.

[`DESIGN.md`](DESIGN.md) explains the design and [`CONTENT.md`](CONTENT.md) the writing.

## Development

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev          # http://localhost:4000
npm run build        # type check, contrast check, build to dist/, then check the built pages
npm run preview      # serve dist/ on http://localhost:4001
npm run share-image  # redraw public/og.png, the picture a shared link shows
```

## Deployment

1. A push to `main` runs [`.github/workflows/image.yml`](.github/workflows/image.yml). It builds and checks the site, then pushes `ghcr.io/jacobkly/jacobkly-web`, tagged `:latest` and `:sha-xxxxxxx`.
2. On the server, [`deploy/docker-compose.yml`](deploy/docker-compose.yml) runs that image: nginx without root, on the shared `edge` Docker network, with no published ports.
3. Watchtower sees the new `:latest` within a minute and restarts the container.
4. A Cloudflare Tunnel routes `jacobkly.com` to `http://jacobkly-web:8080`.

To roll back, run an earlier `:sha-` tag.

To try the image locally:

```sh
docker build -t jacobkly-web .
docker run --rm -p 8099:8080 jacobkly-web   # http://localhost:8099
```
