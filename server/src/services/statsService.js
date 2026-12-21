'use strict';

const fs = require('fs');
const { createHmac } = require('crypto');
const { prisma } = require('../utils/db');
const config = require('../config');

const DAY_MS = 24 * 60 * 60 * 1000;
const BOTS = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|monitor/i;

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: config.stats.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
});

/** Calendar day in the company's time zone, as YYYY-MM-DD. */
function dayOf(date) {
  return dayFormat.format(date);
}

function shiftDay(day, delta) {
  return new Date(Date.parse(day + 'T00:00:00Z') + delta * DAY_MS).toISOString().slice(0, 10);
}

/** Only pages that exist are counted, so nobody can fill the table with junk paths. */
const sitePages = new Set(fs.readdirSync(config.client.site).filter((f) => f.endsWith('.html')).map((f) => '/' + f));

function normalisePath(path) {
  if (path === '/' || path === '/index.html') return '/';
  return sitePages.has(path) ? path : null;
}

/** null: came from another page of this site. '': opened directly. Otherwise the other site's host. */
function referrerHost(referrer, ownHost) {
  if (!referrer) return '';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    return host === ownHost.replace(/^www\./, '') ? null : host.slice(0, 200);
  } catch {
    return '';
  }
}

function deviceOf(userAgent) {
  if (/ipad|tablet|android(?!.*mobile)/i.test(userAgent)) return 'Tablet';
  if (/mobi|iphone|android/i.test(userAgent)) return 'Phone';
  return 'Computer';
}

async function recordView({ path, referrer, ip, userAgent, host }) {
  const page = normalisePath(path);
  if (!page || !userAgent || BOTS.test(userAgent)) return false;
  // The address itself is never stored. The code changes every day, so a person cannot be followed over time.
  const visitor = createHmac('sha256', config.jwt.secret)
    .update([dayOf(new Date()), ip, userAgent].join('|'))
    .digest('hex')
    .slice(0, 32);
  await prisma.pageView.create({
    data: { path: page, referrer: referrerHost(referrer, host), visitor, device: deviceOf(userAgent) },
  });
  return true;
}

function sum(rows, key) {
  return rows.reduce((total, r) => total + r[key], 0);
}

function totalsOf(rows) {
  const visitors = sum(rows, 'visitors');
  const requests = sum(rows, 'requests');
  // Days without a single visit are left out: requests from before counting began would distort the share.
  const counted = sum(rows.filter((r) => r.visitors > 0), 'requests');
  return {
    visitors,
    views: sum(rows, 'views'),
    requests,
    conversion: visitors ? Math.round((counted / visitors) * 1000) / 10 : null,
  };
}

async function getStats(days) {
  const tz = config.stats.timezone;
  const today = dayOf(new Date());
  const from = shiftDay(today, 1 - days);
  const since = new Date(Date.now() - (2 * days + 1) * DAY_MS);

  const [viewRows, requestRows, pages, sources, devices] = await Promise.all([
    prisma.$queryRaw`
      SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS day,
             count(*)::int AS views, count(DISTINCT "visitor")::int AS visitors
      FROM "PageView" WHERE "createdAt" >= ${since} GROUP BY 1`,
    prisma.$queryRaw`
      SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS day,
             count(*)::int AS requests
      FROM "ContactRequest" WHERE "createdAt" >= ${since} GROUP BY 1`,
    prisma.$queryRaw`
      SELECT "path" AS name, count(*)::int AS value FROM "PageView"
      WHERE to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${tz}, 'YYYY-MM-DD') >= ${from}
      GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 8`,
    prisma.$queryRaw`
      SELECT "referrer" AS name, count(DISTINCT "visitor")::int AS value FROM "PageView"
      WHERE "referrer" IS NOT NULL
        AND to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${tz}, 'YYYY-MM-DD') >= ${from}
      GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 8`,
    prisma.$queryRaw`
      SELECT "device" AS name, count(DISTINCT "visitor")::int AS value FROM "PageView"
      WHERE to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${tz}, 'YYYY-MM-DD') >= ${from}
      GROUP BY 1 ORDER BY 2 DESC, 1`,
  ]);

  const views = new Map(viewRows.map((r) => [r.day, r]));
  const requests = new Map(requestRows.map((r) => [r.day, r]));
  const dayRow = (day) => ({
    day,
    visitors: views.get(day)?.visitors ?? 0,
    views: views.get(day)?.views ?? 0,
    requests: requests.get(day)?.requests ?? 0,
  });
  const period = (start) => Array.from({ length: days }, (_, i) => dayRow(shiftDay(start, i)));
  const series = period(from);

  return {
    days,
    series,
    totals: totalsOf(series),
    previous: totalsOf(period(shiftDay(from, -days))),
    pages,
    sources,
    devices,
  };
}

module.exports = { recordView, getStats };
