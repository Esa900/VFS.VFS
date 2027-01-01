import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { DEFAULT_SITE_CONTENT } from './src/data/defaults.ts';
import type {
  EditableInsight,
  EditablePromoSlide,
  EditableTestimonial,
  EnquiryRecord,
  EnquiryStatus,
  RouteLookupRecord,
  SiteContentData,
} from './src/types/site.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const SITE_DATA_FILE = path.resolve(DATA_DIR, 'site-data.json');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');
const LOOKUPS_FILE = path.resolve(DATA_DIR, 'route-lookups.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

// Session signing key from env with random in-memory fallback (never hardcoded)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const MAX_FAILED_ATTEMPTS = 10;
const RATE_WINDOW_MS = 1000 * 60 * 15; // 15 minutes

interface ClaimedAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

const activeSessions = new Map<string, number>(); // tokenHash -> expiresAt
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown, mode = 0o600): void {
  ensureDataDir();
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const tmpPath = `${resolved}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode });
  fs.renameSync(tmpPath, resolved);
}

let siteContent: SiteContentData = readJsonFile<SiteContentData>(
  SITE_DATA_FILE,
  DEFAULT_SITE_CONTENT
);
let enquiries: EnquiryRecord[] = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
let routeLookups: RouteLookupRecord[] = readJsonFile<RouteLookupRecord[]>(
  LOOKUPS_FILE,
  []
);
let claimedAuth: ClaimedAuth | null = readJsonFile<ClaimedAuth | null>(
  ADMIN_AUTH_FILE,
  null
);

function getConfiguredEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function getAuthState(): { configured: boolean; setupRequired: boolean; source: 'env' | 'claimed' | 'none' } {
  if (getConfiguredEnvPasscode().length > 0) {
    return { configured: true, setupRequired: false, source: 'env' };
  }
  if (claimedAuth && claimedAuth.salt && claimedAuth.hash) {
    return { configured: true, setupRequired: false, source: 'claimed' };
  }
  return { configured: false, setupRequired: true, source: 'none' };
}

function hashWithScrypt(secret: string, salt: string): string {
  return crypto.scryptSync(secret, salt, 64).toString('hex');
}

function verifyPasscode(candidate: string): boolean {
  const envPass = getConfiguredEnvPasscode();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (claimedAuth) {
    const derived = Buffer.from(hashWithScrypt(candidate, claimedAuth.salt), 'hex');
    const stored = Buffer.from(claimedAuth.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  }
  return false;
}

function createSessionToken(): string {
  const nonce = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${nonce}.${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  const token = `${payload}.${sig}`;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  activeSessions.set(tokenHash, expiresAt);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [nonce, expiresStr, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (!nonce || !Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return false;
  }
  const payload = `${nonce}.${expiresStr}`;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const sessionExp = activeSessions.get(tokenHash);
  if (!sessionExp || sessionExp < Date.now()) {
    activeSessions.delete(tokenHash);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(key: string): boolean {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function isValidTone(value: unknown): value is EditablePromoSlide['tone'] {
  return (
    value === 'coastal' ||
    value === 'navy' ||
    value === 'slate' ||
    value === 'vermilion' ||
    value === 'steel'
  );
}

function isValidEnquiryStatus(value: unknown): value is EnquiryStatus {
  return value === 'new' || value === 'in_review' || value === 'resolved';
}

function sanitizeSiteContent(input: unknown): SiteContentData | null {
  if (!input || typeof input !== 'object') return null;
  const body = input as Partial<SiteContentData>;
  if (!body.hero || !body.footprint || !Array.isArray(body.promoSlides) || !Array.isArray(body.testimonials) || !Array.isArray(body.insights)) {
    return null;
  }

  const metrics = Array.isArray(body.footprint.metrics)
    ? body.footprint.metrics.slice(0, 3).map((m) => ({
        value: cleanString(m?.value, 24),
        label: cleanString(m?.label, 60),
      }))
    : DEFAULT_SITE_CONTENT.footprint.metrics;

  const promoSlides: EditablePromoSlide[] = body.promoSlides
    .slice(0, 12)
    .map((slide, idx) => ({
      id: cleanString(slide?.id, 60) || `slide-${idx + 1}`,
      headline: cleanString(slide?.headline, 120),
      subline: cleanString(slide?.subline, 160),
      offer: cleanString(slide?.offer, 220),
      ctaLabel: cleanString(slide?.ctaLabel, 48) || 'Learn more',
      partner: cleanString(slide?.partner, 60),
      disclaimer: cleanString(slide?.disclaimer, 80),
      tone: isValidTone(slide?.tone) ? slide.tone : 'navy',
      details: cleanString(slide?.details, 800),
      highlights: Array.isArray(slide?.highlights)
        ? slide.highlights.slice(0, 8).map((h) => cleanString(h, 200)).filter(Boolean)
        : [],
    }))
    .filter((s) => s.headline.length > 0);

  const testimonials: EditableTestimonial[] = body.testimonials
    .slice(0, 24)
    .map((item, idx) => ({
      id: cleanString(item?.id, 60) || `testimonial-${idx + 1}`,
      quote: cleanString(item?.quote, 900),
      author: cleanString(item?.author, 80),
      country: cleanString(item?.country, 60),
    }))
    .filter((t) => t.quote.length > 0 && t.author.length > 0);

  const insights: EditableInsight[] = body.insights
    .slice(0, 24)
    .map((item, idx) => ({
      id: cleanString(item?.id, 60) || `insight-${idx + 1}`,
      title: cleanString(item?.title, 220),
      category: cleanString(item?.category, 60) || 'Insights',
      date: cleanString(item?.date, 40) || 'December 2026',
      readTime: cleanString(item?.readTime, 30) || '4 min read',
      image: sanitizeImageUrl(item?.image),
      imageAlt: cleanString(item?.imageAlt, 200) || undefined,
      featured: Boolean(item?.featured),
      excerpt: cleanString(item?.excerpt, 400),
      paragraphs: Array.isArray(item?.paragraphs)
        ? item.paragraphs.slice(0, 12).map((p) => cleanString(p, 1500)).filter(Boolean)
        : [],
      keyPoints: Array.isArray(item?.keyPoints)
        ? item.keyPoints.slice(0, 10).map((k) => cleanString(k, 240)).filter(Boolean)
        : [],
    }))
    .filter((a) => a.title.length > 0);

  return {
    hero: {
      eyebrowIndividuals: cleanString(body.hero.eyebrowIndividuals, 80) || DEFAULT_SITE_CONTENT.hero.eyebrowIndividuals,
      headlineIndividuals: cleanString(body.hero.headlineIndividuals, 120) || DEFAULT_SITE_CONTENT.hero.headlineIndividuals,
      subcopyIndividuals: cleanString(body.hero.subcopyIndividuals, 300) || DEFAULT_SITE_CONTENT.hero.subcopyIndividuals,
      eyebrowGovernments: cleanString(body.hero.eyebrowGovernments, 80) || DEFAULT_SITE_CONTENT.hero.eyebrowGovernments,
      headlineGovernments: cleanString(body.hero.headlineGovernments, 120) || DEFAULT_SITE_CONTENT.hero.headlineGovernments,
      subcopyGovernments: cleanString(body.hero.subcopyGovernments, 300) || DEFAULT_SITE_CONTENT.hero.subcopyGovernments,
      anniversaryText: cleanString(body.hero.anniversaryText, 80) || DEFAULT_SITE_CONTENT.hero.anniversaryText,
      insuranceNoticePrefix: cleanString(body.hero.insuranceNoticePrefix, 120) || DEFAULT_SITE_CONTENT.hero.insuranceNoticePrefix,
      insuranceHighlight: cleanString(body.hero.insuranceHighlight, 80) || DEFAULT_SITE_CONTENT.hero.insuranceHighlight,
      insuranceNoticeSuffix: cleanString(body.hero.insuranceNoticeSuffix, 80) || DEFAULT_SITE_CONTENT.hero.insuranceNoticeSuffix,
    },
    footprint: {
      eyebrow: cleanString(body.footprint.eyebrow, 40) || 'Footprint',
      headlinePrefix: cleanString(body.footprint.headlinePrefix, 120) || DEFAULT_SITE_CONTENT.footprint.headlinePrefix,
      transactionCount: cleanString(body.footprint.transactionCount, 24) || '581.11',
      headlineSuffix: cleanString(body.footprint.headlineSuffix, 80) || DEFAULT_SITE_CONTENT.footprint.headlineSuffix,
      footnote: cleanString(body.footprint.footnote, 300) || DEFAULT_SITE_CONTENT.footprint.footnote,
      linkLabel: cleanString(body.footprint.linkLabel, 140) || DEFAULT_SITE_CONTENT.footprint.linkLabel,
      metrics,
    },
    promoSlides,
    testimonials,
    insights,
    updatedAt: new Date().toISOString(),
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers (no X-Frame-Options so AI Studio iframe works cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public site content
  app.get('/api/site-data', (_req, res) => {
    res.json(siteContent);
  });

  // Public contact form submission
  app.post('/api/enquiries', (req, res) => {
    const key = `enq:${getClientKey(req)}`;
    if (isRateLimited(key)) {
      res.status(429).json({ error: 'Too many submissions. Please try again later.' });
      return;
    }
    const name = cleanString(req.body?.name, 120);
    const email = cleanString(req.body?.email, 160);
    const topic = cleanString(req.body?.topic, 100) || 'Visa & Appointment Enquiry';
    const message = cleanString(req.body?.message, 2500);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || message.length < 10) {
      res.status(400).json({
        error: 'Please enter your full name, a valid email address, and a message of at least 10 characters.',
      });
      return;
    }

    const record: EnquiryRecord = {
      id: crypto.randomUUID(),
      reference: `VFS-${crypto.randomInt(100000, 999999)}`,
      name,
      email,
      topic,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    enquiries = [record, ...enquiries].slice(0, 500);
    writeJsonFile(ENQUIRIES_FILE, enquiries);
    res.status(201).json({ reference: record.reference, id: record.id });
  });

  // Public route lookup logging (anonymous route pair only, no PII)
  app.post('/api/route-lookups', (req, res) => {
    const serviceTab = cleanString(req.body?.serviceTab, 40);
    const fromCode = cleanString(req.body?.fromCode, 8).toUpperCase();
    const fromName = cleanString(req.body?.fromName, 80);
    const toCode = cleanString(req.body?.toCode, 8).toUpperCase();
    const toName = cleanString(req.body?.toName, 80);
    if (!serviceTab || !fromCode || !toCode) {
      res.status(400).json({ error: 'Invalid route lookup payload' });
      return;
    }
    const entry: RouteLookupRecord = {
      id: crypto.randomUUID(),
      serviceTab,
      fromCode,
      fromName: fromName || fromCode,
      toCode,
      toName: toName || toCode,
      createdAt: new Date().toISOString(),
    };
    routeLookups = [entry, ...routeLookups].slice(0, 300);
    writeJsonFile(LOOKUPS_FILE, routeLookups);
    res.status(201).json({ ok: true });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const state = getAuthState();
    const token = extractBearerToken(req);
    const authenticated = isTokenValid(token);
    res.json({
      configured: state.configured,
      setupRequired: state.setupRequired,
      source: state.source,
      authenticated,
    });
  });

  // One-time first-run setup (strictly disabled if env passcode or claimed hash exists)
  app.post('/api/admin/setup', (req, res) => {
    const state = getAuthState();
    if (!state.setupRequired) {
      res.status(403).json({
        error: 'Admin passcode is already configured.',
      });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({
        error: 'Please choose an admin passcode between 6 and 128 characters.',
      });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashWithScrypt(passcode, salt);
    claimedAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    writeJsonFile(ADMIN_AUTH_FILE, claimedAuth, 0o600);
    const token = createSessionToken();
    res.status(201).json({ token, source: 'claimed' });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const key = `login:${getClientKey(req)}`;
    if (isRateLimited(key)) {
      res.status(429).json({
        error: 'Too many failed attempts. Please wait 15 minutes and try again.',
      });
      return;
    }
    const state = getAuthState();
    if (state.setupRequired) {
      res.status(409).json({
        error: 'Admin passcode is not configured yet. Complete initial setup first.',
      });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyPasscode(passcode)) {
      recordFailedAttempt(key);
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    loginAttempts.delete(key);
    const token = createSessionToken();
    res.json({ token, source: state.source });
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      activeSessions.delete(tokenHash);
    }
    res.json({ ok: true });
  });

  // Protected admin overview
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
    const resolvedEnquiries = enquiries.filter((e) => e.status === 'resolved').length;
    res.json({
      totalEnquiries: enquiries.length,
      newEnquiries,
      resolvedEnquiries,
      totalRouteLookups: routeLookups.length,
      promoSlidesCount: siteContent.promoSlides.length,
      testimonialsCount: siteContent.testimonials.length,
      insightsCount: siteContent.insights.length,
      updatedAt: siteContent.updatedAt,
      recentLookups: routeLookups.slice(0, 12),
      recentEnquiries: enquiries.slice(0, 6),
    });
  });

  // Protected site content save
  app.put('/api/admin/site-data', requireAdmin, (req, res) => {
    const sanitized = sanitizeSiteContent(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid site content payload.' });
      return;
    }
    siteContent = sanitized;
    writeJsonFile(SITE_DATA_FILE, siteContent);
    res.json(siteContent);
  });

  // Protected site content reset
  app.post('/api/admin/site-data/reset', requireAdmin, (_req, res) => {
    siteContent = {
      ...DEFAULT_SITE_CONTENT,
      updatedAt: new Date().toISOString(),
    };
    writeJsonFile(SITE_DATA_FILE, siteContent);
    res.json(siteContent);
  });

  // Protected enquiries list
  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    res.json(enquiries);
  });

  // Protected enquiry status update
  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = cleanString(req.params.id, 80);
    const status = req.body?.status;
    if (!isValidEnquiryStatus(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const target = enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    target.status = status;
    writeJsonFile(ENQUIRIES_FILE, enquiries);
    res.json(target);
  });

  // Protected enquiry delete
  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = cleanString(req.params.id, 80);
    const before = enquiries.length;
    enquiries = enquiries.filter((e) => e.id !== id);
    if (enquiries.length === before) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    writeJsonFile(ENQUIRIES_FILE, enquiries);
    res.json({ ok: true });
  });

  // Protected route lookups list
  app.get('/api/admin/lookups', requireAdmin, (_req, res) => {
    res.json(routeLookups);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
