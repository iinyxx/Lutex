# Lutex

Run the dashboard, API, bot, storage service, MongoDB, and Redis with one Docker Compose command. Service credentials and public URLs come from one root `.env` file.

## Local setup

1. Install Docker with the Compose plugin and Bun 1.4.0.
2. Copy `.env.example` to `.env`.
3. Set `BOT_ID`, `BOT_TOKEN`, and `API_OAUTH_CLIENT_SECRET` from your Discord application. Generate separate random values for the session, internal API authorization, Mongo username, and Mongo password. For example, run `openssl rand -hex 32` once per value and paste each result into `.env`.
4. Keep `API_MODE=production` and `BOT_MODE=production`. Production mode requires MongoDB authentication. Do not use the example values as credentials.
5. Add `http://localhost:2025/auth/callback` to the Discord application's OAuth2 redirect URLs.
6. Start the stack:

   ```sh
   sudo docker compose up --build -d
   ```

Open the dashboard at [http://localhost:3000](http://localhost:3000). View service logs with `sudo docker compose logs -f`. Stop the stack with `sudo docker compose down`; this keeps the database and uploaded media volumes.

## Use your own domain

Set the three public URLs in the root `.env` file, without a trailing slash:

```dotenv
NEXT_PUBLIC_SITE_URL=https://dashboard.example.com
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_CDN_URL=https://cdn.example.com
```

Point DNS for all three names to the server and serve them over HTTPS. Compose binds the dashboard, API, and CDN host ports to `127.0.0.1`, so a reverse proxy on the same server can reach them while direct internet connections cannot bypass TLS. The default host ports are `3000`, `2025`, and `5000`. For example, Caddy can handle DNS-backed HTTPS automatically:

```caddyfile
dashboard.example.com {
    reverse_proxy localhost:3000
}

api.example.com {
    reverse_proxy localhost:2025
}

cdn.example.com {
    reverse_proxy localhost:5000
}
```

Keep MongoDB and Redis private to Docker.

For a public deployment, keep `API_MODE=production` and `BOT_MODE=production`, replace every example credential, and set the three public URLs to their HTTPS domain names. The API uses its public URL to set the secure session cookie. Keep the reverse proxy and Compose stack on the same host because the published service ports are loopback-only.

In the Discord application's OAuth2 settings, add both redirect URLs:

- `${NEXT_PUBLIC_API_URL}/auth/callback` for dashboard sign-in.
- `${NEXT_PUBLIC_SITE_URL}/en/dashboard` for the bot invite flow.

Then rebuild so the dashboard receives the updated public URLs:

```sh
sudo docker compose up --build -d
```

Use hostnames under the same parent domain for the dashboard and API so browser session cookies work consistently. `API_SESSION_COOKIE_DOMAIN` can be set to `.example.com` if the cookie must be shared across subdomains; it is blank by default.

MongoDB uses the bundled private service by default. `MONGO_DATA_PATH=mongo-data` keeps its files in a Docker-managed volume. To choose a host directory, set it to an absolute path such as `/srv/lutex/mongodb` (or a relative path such as `./data/mongodb`) in `.env`. Changing this path does not copy existing database files; migrate them before switching an existing install. Set `MONGO_URL`, `MONGO_USER`, and `MONGO_PASSWORD` in `.env` to use MongoDB authentication or another MongoDB server. The public API and CDN URLs are also used when generating dashboard and bot links, validating browser origins, and building dashboard metadata.
