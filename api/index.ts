import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

dotenv.config();

type PromoTone = 'coastal' | 'navy' | 'slate' | 'vermilion' | 'steel';
type EnquiryStatus = 'new' | 'in_review' | 'resolved';

interface SiteHeroContent {
  eyebrowIndividuals: string;
  headlineIndividuals: string;
  subcopyIndividuals: string;
  eyebrowGovernments: string;
  headlineGovernments: string;
  subcopyGovernments: string;
  anniversaryText: string;
  insuranceNoticePrefix: string;
  insuranceHighlight: string;
  insuranceNoticeSuffix: string;
}

interface SiteFootprintMetric {
  value: string;
  label: string;
}

interface SiteFootprintContent {
  eyebrow: string;
  headlinePrefix: string;
  transactionCount: string;
  headlineSuffix: string;
  footnote: string;
  linkLabel: string;
  metrics: SiteFootprintMetric[];
}

interface EditablePromoSlide {
  id: string;
  headline: string;
  subline: string;
  offer: string;
  ctaLabel: string;
  partner: string;
  disclaimer: string;
  tone: PromoTone;
  details: string;
  highlights: string[];
}

interface EditableTestimonial {
  id: string;
  quote: string;
  author: string;
  country: string;
}

interface EditableInsight {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  featured: boolean;
  excerpt: string;
  paragraphs: string[];
  keyPoints: string[];
}

interface SiteContentData {
  hero: SiteHeroContent;
  footprint: SiteFootprintContent;
  promoSlides: EditablePromoSlide[];
  testimonials: EditableTestimonial[];
  insights: EditableInsight[];
  updatedAt: string;
}

interface EnquiryRecord {
  id: string;
  reference: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

interface RouteLookupRecord {
  id: string;
  serviceTab: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  createdAt: string;
}

interface ClaimedAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel
  ? path.join(os.tmpdir(), 'vfs-global-data')
  : path.resolve(process.cwd(), 'data');

const SITE_DATA_FILE = path.join(DATA_DIR, 'site-data.json');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const LOOKUPS_FILE = path.join(DATA_DIR, 'route-lookups.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const MAX_FAILED_ATTEMPTS = 10;
const RATE_WINDOW_MS = 1000 * 60 * 15; // 15 minutes

// Ephemeral fallback key only when neither SESSION_SECRET nor ADMIN_PASSCODE is configured
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

const revokedTokens = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getConfiguredEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function getSigningSecret(): string {
  const explicit = (process.env.SESSION_SECRET ?? '').trim();
  if (explicit.length >= 16) {
    return explicit;
  }
  const envPass = getConfiguredEnvPasscode();
  if (envPass.length > 0) {
    // Deterministic across serverless cold starts/instances without storing a separate secret
    return crypto
      .createHash('sha256')
      .update(`vfs-global-session-v1:${envPass}`)
      .digest('hex');
  }
  return EPHEMERAL_SECRET;
}

function ensureDataDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
  } catch {
    // Ignore read-only filesystem errors; in-memory state still works for the warm instance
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
  try {
    ensureDataDir();
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(path.resolve(DATA_DIR) + path.sep)) {
      return;
    }
    const tmpPath = `${resolved}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode });
    fs.renameSync(tmpPath, resolved);
  } catch {
    // Keep warm in-memory state operational if filesystem is temporarily unavailable
  }
}

function deleteJsonFile(filePath: string): void {
  try {
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(path.resolve(DATA_DIR) + path.sep)) {
      return;
    }
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Ignore
  }
}

let customSiteContent: SiteContentData | null = readJsonFile<SiteContentData | null>(
  SITE_DATA_FILE,
  null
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

function getAuthState(): {
  configured: boolean;
  setupRequired: boolean;
  source: 'env' | 'claimed' | 'none';
} {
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
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function pruneRevokedTokens(): void {
  const now = Date.now();
  for (const [hash, exp] of revokedTokens.entries()) {
    if (exp < now) revokedTokens.delete(hash);
  }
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
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  pruneRevokedTokens();
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  if (revokedTokens.has(tokenHash)) {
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
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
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

function isValidTone(value: unknown): value is PromoTone {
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
  if (
    !body.hero ||
    !body.footprint ||
    !Array.isArray(body.promoSlides) ||
    !Array.isArray(body.testimonials) ||
    !Array.isArray(body.insights)
  ) {
    return null;
  }

  const metrics = Array.isArray(body.footprint.metrics)
    ? body.footprint.metrics.slice(0, 3).map((m) => ({
        value: cleanString(m?.value, 24),
        label: cleanString(m?.label, 60),
      }))
    : [];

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
        ? slide.highlights
            .slice(0, 8)
            .map((h) => cleanString(h, 200))
            .filter(Boolean)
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
        ? item.paragraphs
            .slice(0, 12)
            .map((p) => cleanString(p, 1500))
            .filter(Boolean)
        : [],
      keyPoints: Array.isArray(item?.keyPoints)
        ? item.keyPoints
            .slice(0, 10)
            .map((k) => cleanString(k, 240))
            .filter(Boolean)
        : [],
    }))
    .filter((a) => a.title.length > 0);

  return {
    hero: {
      eyebrowIndividuals: cleanString(body.hero.eyebrowIndividuals, 80),
      headlineIndividuals: cleanString(body.hero.headlineIndividuals, 120),
      subcopyIndividuals: cleanString(body.hero.subcopyIndividuals, 300),
      eyebrowGovernments: cleanString(body.hero.eyebrowGovernments, 80),
      headlineGovernments: cleanString(body.hero.headlineGovernments, 120),
      subcopyGovernments: cleanString(body.hero.subcopyGovernments, 300),
      anniversaryText: cleanString(body.hero.anniversaryText, 80),
      insuranceNoticePrefix: cleanString(body.hero.insuranceNoticePrefix, 120),
      insuranceHighlight: cleanString(body.hero.insuranceHighlight, 80),
      insuranceNoticeSuffix: cleanString(body.hero.insuranceNoticeSuffix, 80),
    },
    footprint: {
      eyebrow: cleanString(body.footprint.eyebrow, 40) || 'Footprint',
      headlinePrefix: cleanString(body.footprint.headlinePrefix, 120),
      transactionCount: cleanString(body.footprint.transactionCount, 24) || '581.11',
      headlineSuffix: cleanString(body.footprint.headlineSuffix, 80),
      footnote: cleanString(body.footprint.footnote, 300),
      linkLabel: cleanString(body.footprint.linkLabel, 140),
      metrics,
    },
    promoSlides,
    testimonials,
    insights,
    updatedAt: new Date().toISOString(),
  };
}

export function attachApiRoutes(app: express.Express): void {
  app.use(express.json({ limit: '512kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public site content
  app.get('/api/site-data', (_req, res) => {
    if (!customSiteContent) {
      res.json({ isDefault: true });
      return;
    }
    res.json(customSiteContent);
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
        error:
          'Please enter your full name, a valid email address, and a message of at least 10 characters.',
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

  // One-time first-run setup (disabled once env passcode or claimed hash exists)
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
      revokedTokens.set(tokenHash, Date.now() + SESSION_TTL_MS);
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
      promoSlidesCount: customSiteContent?.promoSlides.length ?? 5,
      testimonialsCount: customSiteContent?.testimonials.length ?? 6,
      insightsCount: customSiteContent?.insights.length ?? 4,
      updatedAt: customSiteContent?.updatedAt ?? new Date().toISOString(),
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
    customSiteContent = sanitized;
    writeJsonFile(SITE_DATA_FILE, customSiteContent);
    res.json(customSiteContent);
  });

  // Protected site content reset
  app.post('/api/admin/site-data/reset', requireAdmin, (_req, res) => {
    customSiteContent = null;
    deleteJsonFile(SITE_DATA_FILE);
    res.json({ isDefault: true, updatedAt: new Date().toISOString() });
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
}

// Default Express app exported for Vercel Serverless Functions (/api/*)
const vercelApp = express();
vercelApp.set('trust proxy', 1);
vercelApp.disable('x-powered-by');
attachApiRoutes(vercelApp);
vercelApp.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

export default vercelApp;
