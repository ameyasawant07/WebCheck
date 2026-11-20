import initSqlJs, { Database as SqlJsDatabase, SqlValue } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { ScanComparison, ScanResult, ScanSummary } from '../types/index.js';

let dbInstance: SqlJsDatabase | null = null;
const dbDir = path.resolve(process.cwd(), 'data');
const dbFilePath = path.join(dbDir, 'webcheck.sqlite');

/**
 * Initializes the SQLite database and ensures the schema exists.
 */
export async function getDatabase(): Promise<SqlJsDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await initSqlJs();

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(dbFilePath)) {
    try {
      const fileBuffer = fs.readFileSync(dbFilePath);
      dbInstance = new SQL.Database(fileBuffer);
    } catch (_e) {
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
  }

  // Schema creation
  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS scans (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      finalUrl TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      durationMs INTEGER NOT NULL,
      overallScore INTEGER NOT NULL,
      rating TEXT NOT NULL,
      brokenLinksScore INTEGER NOT NULL,
      accessibilityScore INTEGER NOT NULL,
      imagesScore INTEGER NOT NULL,
      performanceScore INTEGER NOT NULL,
      seoScore INTEGER NOT NULL,
      brokenLinksCount INTEGER NOT NULL,
      accessibilityIssuesCount INTEGER NOT NULL,
      imageIssuesCount INTEGER NOT NULL,
      seoErrorsCount INTEGER NOT NULL,
      rawData TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_scans_timestamp ON scans(timestamp DESC);
  `);

  persistDatabase();
  return dbInstance;
}

function persistDatabase(): void {
  if (!dbInstance) return;
  const binaryArray = dbInstance.export();
  const buffer = Buffer.from(binaryArray);
  fs.writeFileSync(dbFilePath, buffer);
}

/**
 * Saves a full scan result to SQLite.
 */
export async function saveScan(scan: ScanResult): Promise<void> {
  const db = await getDatabase();
  const rawJson = JSON.stringify(scan);

  db.run(
    `INSERT OR REPLACE INTO scans (
      id, url, finalUrl, timestamp, durationMs, overallScore, rating,
      brokenLinksScore, accessibilityScore, imagesScore, performanceScore, seoScore,
      brokenLinksCount, accessibilityIssuesCount, imageIssuesCount, seoErrorsCount, rawData
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      scan.id,
      scan.url,
      scan.finalUrl,
      scan.timestamp,
      scan.durationMs,
      scan.scores.overall,
      scan.scores.rating,
      scan.scores.brokenLinks,
      scan.scores.accessibility,
      scan.scores.images,
      scan.scores.performance,
      scan.scores.seo,
      scan.brokenLinks.brokenCount,
      scan.accessibility.totalIssues,
      scan.images.problematicCount,
      scan.seo.errorsCount,
      rawJson,
    ]
  );

  persistDatabase();
}

/**
 * Returns summaries of all scans, optionally filtered by a search query.
 */
export async function getScans(searchQuery?: string): Promise<ScanSummary[]> {
  const db = await getDatabase();

  let query = `
    SELECT id, url, timestamp, durationMs, overallScore, rating,
           brokenLinksCount, accessibilityIssuesCount, imageIssuesCount,
           performanceScore, seoErrorsCount
    FROM scans
  `;
  const params: SqlValue[] = [];

  if (searchQuery && searchQuery.trim()) {
    query += ` WHERE url LIKE ? OR rating LIKE ?`;
    const wildcard = `%${searchQuery.trim()}%`;
    params.push(wildcard, wildcard);
  }

  query += ` ORDER BY timestamp DESC LIMIT 100`;

  const results = db.exec(query, params);
  if (!results.length) return [];

  const columns = results[0].columns;
  const values = results[0].values;

  return values.map((row) => {
    const item: Record<string, unknown> = {};
    columns.forEach((col, idx) => {
      item[col] = row[idx];
    });

    return {
      id: String(item.id),
      url: String(item.url),
      timestamp: String(item.timestamp),
      durationMs: Number(item.durationMs),
      overallScore: Number(item.overallScore),
      rating: String(item.rating) as ScanSummary['rating'],
      brokenLinksCount: Number(item.brokenLinksCount),
      accessibilityIssuesCount: Number(item.accessibilityIssuesCount),
      imageIssuesCount: Number(item.imageIssuesCount),
      performanceScore: Number(item.performanceScore),
      seoErrorsCount: Number(item.seoErrorsCount),
    };
  });
}

/**
 * Retrieves a full scan result by ID.
 */
export async function getScanById(id: string): Promise<ScanResult | null> {
  const db = await getDatabase();
  const res = db.exec(`SELECT rawData FROM scans WHERE id = ? LIMIT 1`, [id]);
  if (!res.length || !res[0].values.length) {
    return null;
  }
  const rawJson = String(res[0].values[0][0]);
  return JSON.parse(rawJson) as ScanResult;
}

/**
 * Deletes a single scan by ID.
 */
export async function deleteScan(id: string): Promise<boolean> {
  const db = await getDatabase();
  db.run(`DELETE FROM scans WHERE id = ?`, [id]);
  persistDatabase();
  return true;
}

/**
 * Clears all scan history.
 */
export async function clearAllScans(): Promise<void> {
  const db = await getDatabase();
  db.run(`DELETE FROM scans`);
  persistDatabase();
}

/**
 * Compares two scans and computes deltas for health scores and finding counts.
 */
export async function compareScans(id1: string, id2: string): Promise<ScanComparison | null> {
  const [s1, s2] = await Promise.all([getScanById(id1), getScanById(id2)]);
  if (!s1 || !s2) return null;

  const summary1: ScanSummary = {
    id: s1.id,
    url: s1.url,
    timestamp: s1.timestamp,
    durationMs: s1.durationMs,
    overallScore: s1.scores.overall,
    rating: s1.scores.rating,
    brokenLinksCount: s1.brokenLinks.brokenCount,
    accessibilityIssuesCount: s1.accessibility.totalIssues,
    imageIssuesCount: s1.images.problematicCount,
    performanceScore: s1.scores.performance,
    seoErrorsCount: s1.seo.errorsCount,
  };

  const summary2: ScanSummary = {
    id: s2.id,
    url: s2.url,
    timestamp: s2.timestamp,
    durationMs: s2.durationMs,
    overallScore: s2.scores.overall,
    rating: s2.scores.rating,
    brokenLinksCount: s2.brokenLinks.brokenCount,
    accessibilityIssuesCount: s2.accessibility.totalIssues,
    imageIssuesCount: s2.images.problematicCount,
    performanceScore: s2.scores.performance,
    seoErrorsCount: s2.seo.errorsCount,
  };

  return {
    scan1: summary1,
    scan2: summary2,
    overallDiff: summary2.overallScore - summary1.overallScore,
    brokenLinksDiff: summary2.brokenLinksCount - summary1.brokenLinksCount,
    accessibilityDiff: summary2.accessibilityIssuesCount - summary1.accessibilityIssuesCount,
    performanceDiff: summary2.performanceScore - summary1.performanceScore,
    seoDiff: summary2.seoErrorsCount - summary1.seoErrorsCount,
  };
}
