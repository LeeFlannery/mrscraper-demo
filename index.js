#!/usr/bin/env node

const { program } = require("commander");
const { writeFileSync, mkdirSync, existsSync } = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const BASE_URL = "https://api.app.mrscraper.com";

function getToken() {
  const token = process.env.MRSCRAPER_API_TOKEN;
  if (!token) {
    console.error("Error: MRSCRAPER_API_TOKEN not set. Copy .env.example to .env and add your token.");
    process.exit(1);
  }
  return token;
}

async function api(method, path, body) {
  const token = getToken();
  const url = `${BASE_URL}${path}`;
  const options = {
    method,
    headers: {
      "x-api-token": token,
      accept: "application/json",
    },
  };

  if (body) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  const data = await res.json();

  if (!res.ok) {
    console.error(`API Error (${res.status}):`, JSON.stringify(data, null, 2));
    process.exit(1);
  }

  return data;
}

const OUTPUT_DIR = path.join(process.cwd(), "output");

function saveResult(filename, data) {
  if (!existsSync(OUTPUT_DIR)) mkdirSync(OUTPUT_DIR, { recursive: true });
  const filePath = path.join(OUTPUT_DIR, filename);
  writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`  Saved to:    ${filePath}`);
}

program
  .name("mrscraper")
  .description("CLI to test the MrScraper API")
  .version("1.0.0");

// Verify token / account info
program
  .command("whoami")
  .description("Verify your API token and show account info")
  .action(async () => {
    const data = await api("GET", "/api/v1/subscription-accounts");
    console.log("\nAccount Info:");
    console.log(`  Name:         ${data.data.user.name}`);
    console.log(`  Email:        ${data.data.user.email}`);
    console.log(`  Token Usage:  ${data.data.tokenUsage} / ${data.data.tokenLimit}`);
    console.log(`  Plan Status:  ${data.data.stripeStatus}`);
    console.log(`  Rate Limit:   ${data.data.rateLimit} req / ${data.data.rateTtl}s`);
    console.log();
  });

// Create and run AI scraper
program
  .command("scrape")
  .description("Create and run an AI scraper")
  .requiredOption("-u, --url <url>", "Target URL to scrape")
  .requiredOption("-m, --message <message>", "Natural language instruction for what to extract")
  .option("-a, --agent <type>", "AI agent type: general, map, or listing", "general")
  .option("-p, --proxy <country>", "Proxy country code (e.g. US, GB)")
  .option("-o, --output <file>", "Output filename (saved in ./output/)")
  .action(async (opts) => {
    const body = {
      url: opts.url,
      message: opts.message,
      agent: opts.agent,
    };
    if (opts.proxy) body.proxyCountry = opts.proxy;

    console.log(`\nCreating AI scraper for: ${opts.url}`);
    console.log(`Instruction: "${opts.message}"`);
    console.log(`Agent: ${opts.agent}\n`);

    const data = await api("POST", "/api/v1/scrapers-ai", body);

    console.log("Scraper created!");
    console.log(`  Result ID:   ${data.id}`);
    console.log(`  Scraper ID:  ${data.scraperId}`);
    console.log(`  Status:      ${data.status}`);
    console.log(`  Token Usage: ${data.tokenUsage}`);
    console.log(`  Runtime:     ${data.runtime}s`);

    const filename = opts.output || `scrape-${data.id}.json`;
    saveResult(filename, data);

    if (data.data) {
      console.log("\nExtracted Data:");
      console.log(JSON.stringify(data.data, null, 2));
    }

    console.log(`\nTo rerun: mrscraper rerun -s ${data.scraperId} -u "${opts.url}"`);
    console.log();
  });

// Rerun AI scraper
program
  .command("rerun")
  .description("Rerun an existing AI scraper")
  .requiredOption("-s, --scraper-id <id>", "Scraper ID to rerun")
  .requiredOption("-u, --url <url>", "URL to scrape")
  .option("--max-depth <n>", "Max crawl depth (map agent)", parseInt)
  .option("--max-pages <n>", "Max pages to scrape (map agent)", parseInt)
  .option("--limit <n>", "Limit number of results (map agent)", parseInt)
  .option("--include <pattern>", "Regex pattern to include URLs (map agent)")
  .option("--exclude <pattern>", "Regex pattern to exclude URLs (map agent)")
  .option("-o, --output <file>", "Output filename (saved in ./output/)")
  .action(async (opts) => {
    const body = {
      scraperId: opts.scraperId,
      url: opts.url,
    };
    if (opts.maxDepth) body.maxDepth = opts.maxDepth;
    if (opts.maxPages) body.maxPages = opts.maxPages;
    if (opts.limit) body.limit = opts.limit;
    if (opts.include) body.includePatterns = opts.include;
    if (opts.exclude) body.excludePatterns = opts.exclude;

    console.log(`\nRerunning scraper ${opts.scraperId}...`);
    const data = await api("POST", "/api/v1/scrapers-ai-rerun", body);

    console.log("Rerun complete!");
    console.log(`  Result ID:   ${data.id}`);
    console.log(`  Status:      ${data.status}`);
    console.log(`  Token Usage: ${data.tokenUsage}`);
    console.log(`  Runtime:     ${data.runtime}s`);

    const filename = opts.output || `rerun-${data.id}.json`;
    saveResult(filename, data);

    if (data.data) {
      console.log("\nExtracted Data:");
      console.log(JSON.stringify(data.data, null, 2));
    }
    console.log();
  });

// List results
program
  .command("results")
  .description("List scraping results")
  .option("-p, --page <n>", "Page number", parseInt, 1)
  .option("-s, --size <n>", "Page size", parseInt, 10)
  .option("--sort <field>", "Sort field", "updatedAt")
  .option("--order <dir>", "Sort order: ASC or DESC", "DESC")
  .option("-q, --search <query>", "Search query")
  .action(async (opts) => {
    const params = new URLSearchParams({
      page: opts.page,
      pageSize: opts.size,
      sortField: opts.sort,
      sortOrder: opts.order,
    });
    if (opts.search) params.set("search", opts.search);

    const data = await api("GET", `/api/v1/results?${params}`);

    console.log(`\nResults (page ${data.meta.page}/${data.meta.totalPage}, total: ${data.meta.total}):\n`);

    if (data.data.length === 0) {
      console.log("  No results found.\n");
      return;
    }

    for (const r of data.data) {
      console.log(`  [${r.status}] ${r.id}`);
      console.log(`    Type: ${r.type} | URL: ${r.url}`);
      console.log(`    Tokens: ${r.tokenUsage} | Created: ${r.createdAt}`);
      console.log();
    }
  });

// Get result detail
program
  .command("result <id>")
  .description("Get detailed result by ID")
  .option("-o, --output <file>", "Output filename (saved in ./output/)")
  .action(async (id, opts) => {
    const data = await api("GET", `/api/v1/results/${encodeURIComponent(id)}`);
    const r = Array.isArray(data.data) ? data.data[0] : data.data;

    console.log(`\nResult: ${r.id}`);
    console.log(`  Status:      ${r.status}`);
    console.log(`  Type:        ${r.type}`);
    console.log(`  URL:         ${r.url}`);
    console.log(`  Tokens:      ${r.tokenUsage}`);
    console.log(`  Runtime:     ${r.runtime}s`);
    console.log(`  Created:     ${r.createdAt}`);

    if (r.error) console.log(`  Error:       ${r.error}`);

    const filename = opts.output || `result-${r.id}.json`;
    saveResult(filename, r);

    if (r.data) {
      console.log("\nExtracted Data:");
      const parsed = typeof r.data === "string" ? JSON.parse(r.data) : r.data;
      console.log(JSON.stringify(parsed, null, 2));
    }
    console.log();
  });

program.parse();
