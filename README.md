# MrScraper CLI

A Node.js command-line tool for testing the [MrScraper API](https://docs.mrscraper.com/docs/api/overview). Create AI-powered web scrapers, rerun them, and browse results -- all from your terminal.

A [Postman collection](#postman) is also included for testing via GUI.

## Quickstart

### 1. Get your API token

1. Log in to the [MrScraper dashboard](https://v3.app.mrscraper.com/auth/login)
2. Click your profile icon (top-right corner)
3. Select **API Tokens**
4. Click **New Token**, give it a name and expiration date, then click **Create**
5. Copy the token -- you won't be able to see it again

> Never expose your API token in client-side code. Always store it in an environment variable or server configuration.

### 2. Install and configure

```bash
git clone <this-repo> && cd mrscraper-demo
npm install
npm run build
cp .env.example .env
```

Open `.env` and paste your token:

```
MRSCRAPER_API_TOKEN=atk_your_token_here
```

### 3. Link the CLI globally (optional)

```bash
npm link
```

This lets you run `mrscraper` from anywhere. For development without rebuilding, use `npm run dev`.

### 4. Verify it works

```bash
mrscraper whoami
```

You should see your name, email, and token usage.

### 5. Run your first scrape

```bash
mrscraper scrape -u "https://books.toscrape.com" -m "Extract all book titles and prices"
```

The result prints to the terminal and saves as JSON in the `./output/` directory.

## Commands

### `whoami` -- Verify your API token

```bash
mrscraper whoami
```

Shows your account name, email, token usage, plan status, and rate limits.

### `scrape` -- Create and run an AI scraper

```bash
mrscraper scrape -u "https://news.ycombinator.com" -m "Get the top 10 post titles and their URLs"
mrscraper scrape -u "https://example.com" -m "Extract all product names" -a listing -p US
```

| Flag | Description | Required |
|------|-------------|----------|
| `-u, --url <url>` | Target URL to scrape | Yes |
| `-m, --message <msg>` | Natural language instruction for what to extract | Yes |
| `-a, --agent <type>` | AI agent type: `general`, `map`, or `listing` (default: `general`) | No |
| `-p, --proxy <country>` | Proxy country code (e.g. `US`, `GB`) for geo-restricted content | No |
| `-o, --output <file>` | Custom output filename (saved in `./output/`) | No |

**Agent types:**
- `general` -- Default. Best for extracting specific data from a single page.
- `map` -- Crawls links across multiple pages. Supports `--max-depth`, `--max-pages`, `--limit`, `--include`, and `--exclude` options on `rerun`.
- `listing` -- Optimized for pages with repeated items (product lists, search results, etc.)

**Note:** The initial `scrape` creates the scraper and returns example data. To get the full output, use `rerun` with the scraper ID that's printed after creation.

### `rerun` -- Rerun an existing scraper

```bash
mrscraper rerun -s <scraper-id> -u "https://books.toscrape.com"
mrscraper rerun -s <scraper-id> -u "https://example.com" --max-depth 3 --max-pages 100
```

| Flag | Description | Required |
|------|-------------|----------|
| `-s, --scraper-id <id>` | Scraper ID to rerun (printed after `scrape`) | Yes |
| `-u, --url <url>` | URL to scrape | Yes |
| `--max-depth <n>` | Max crawl depth (map agent only) | No |
| `--max-pages <n>` | Max pages to scrape (map agent only) | No |
| `--limit <n>` | Max number of results (map agent only) | No |
| `--include <pattern>` | Regex to include specific URLs (map agent only) | No |
| `--exclude <pattern>` | Regex to exclude specific URLs (map agent only) | No |
| `-o, --output <file>` | Custom output filename | No |

### `results` -- List all scraping results

```bash
mrscraper results
mrscraper results --page 2 --size 20
mrscraper results -q "ycombinator"
```

| Flag | Description | Default |
|------|-------------|---------|
| `-p, --page <n>` | Page number | `1` |
| `-s, --size <n>` | Results per page | `10` |
| `--sort <field>` | Sort field | `updatedAt` |
| `--order <dir>` | Sort direction: `ASC` or `DESC` | `DESC` |
| `-q, --search <query>` | Search across results | -- |

### `result <id>` -- Get a specific result

```bash
mrscraper result <id>
mrscraper result <id> -o my-result.json
```

| Flag | Description | Required |
|------|-------------|----------|
| `-o, --output <file>` | Custom output filename | No |

## Verbose mode

Add `-v` before any command to see the full HTTP request and response:

```bash
mrscraper -v scrape -u "https://example.com" -m "Get all headings"
```

This shows the request method, URL, headers (token masked), request body, response status, timing, and the full JSON response. Useful for debugging.

## Output

All `scrape`, `rerun`, and `result` commands automatically save the full JSON response to `./output/`. Files are named by default:

- `output/scrape-<result-id>.json`
- `output/rerun-<result-id>.json`
- `output/result-<result-id>.json`

Use `-o <filename>` on any of these commands to choose your own name.

## Postman

A Postman collection is included at `mrscraper.postman_collection.json`. Import it into Postman to test the API with a GUI.

The collection includes all endpoints, pre-configured auth, and auto-saves `scraperId` / `resultId` between requests so you can chain them together.

## API Reference

- [API Overview](https://docs.mrscraper.com/docs/api/overview)
- [Authentication](https://docs.mrscraper.com/docs/api/authentication)
- [Create AI Scraper](https://docs.mrscraper.com/docs/api/v3/scraper/ai-init)
- [Rerun AI Scraper](https://docs.mrscraper.com/docs/api/v3/scraper/ai-rerun)
- [Get All Results](https://docs.mrscraper.com/docs/api/v3/result/all)
- [Get Result Detail](https://docs.mrscraper.com/docs/api/v3/result/detail)
- [Error Handling](https://docs.mrscraper.com/docs/api/error-handling)
