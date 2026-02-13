# MrScraper CLI

A Node.js command-line tool for testing the [MrScraper API](https://docs.mrscraper.com/docs/api/overview). Create AI-powered web scrapers, rerun them, and browse results -- all from your terminal.

## Setup

```bash
npm install
cp .env.example .env
```

Add your API token to `.env`:

```
MRSCRAPER_API_TOKEN=your_token_here
```

To use the `mrscraper` command globally:

```bash
npm link
```

## Commands

### Verify your token

```bash
mrscraper whoami
```

### Create an AI scraper

```bash
mrscraper scrape -u "https://books.toscrape.com" -m "Extract all book titles and prices"
```

Options:
- `-u, --url` -- Target URL (required)
- `-m, --message` -- Natural language extraction instruction (required)
- `-a, --agent` -- AI agent type: `general`, `map`, or `listing` (default: `general`)
- `-p, --proxy` -- Proxy country code (e.g. `US`, `GB`)
- `-o, --output` -- Custom output filename

### Rerun an existing scraper

```bash
mrscraper rerun -s <scraper-id> -u "https://books.toscrape.com"
```

Options:
- `-s, --scraper-id` -- Scraper ID to rerun (required)
- `-u, --url` -- URL to scrape (required)
- `--max-depth` -- Max crawl depth (map agent)
- `--max-pages` -- Max pages to scrape (map agent)
- `--limit` -- Limit number of results (map agent)
- `--include` -- Regex pattern to include URLs (map agent)
- `--exclude` -- Regex pattern to exclude URLs (map agent)
- `-o, --output` -- Custom output filename

### List results

```bash
mrscraper results
mrscraper results --page 2 --size 20
```

### Get a specific result

```bash
mrscraper result <id>
mrscraper result <id> -o my-result.json
```

## Output

All scrape, rerun, and result commands automatically save the full JSON response to the `./output/` directory.
