# Strumble sync

Keeps Strumble settings the same on every device that opened a person's private link. It is a small Cloudflare Worker with a D1 database, on the free plan.

**What it stores:** a first name, and per profile the key, capo, genres, display options and marked chords. Nothing else.

**What stays on each device:** chord size, print ticks, and whether the drawer is open.

**Who can use it:** only people with a profile. The link is the password, so anyone who has it can read and change those settings.

## Set it up (done Dec 27, 2026; only needed to start over)

1. `npx wrangler d1 create strumble-sync`, then put the id it prints in `wrangler.toml`.
2. `npx wrangler d1 execute strumble-sync --remote --file schema.sql`
3. `npx wrangler deploy`, then put the address it prints in `SYNC_URL` in `strumble/index.html`. While `SYNC_URL` is empty, the page has no sync at all.

## Add a person

1. Make a key: `openssl rand -hex 16`
2. Hash it: `printf %s THE_KEY | sha256sum`
3. `npx wrangler d1 execute strumble-sync --remote --command "INSERT INTO profiles VALUES ('THE_HASH', 'Name')"`
4. Their link is `https://matthewdishner.com/strumble/#me=THE_KEY`. Never put a key or a link in this public repository.

To cut off a lost link, delete that row from `profiles` and add a new one.
