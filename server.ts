import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_ENQUIRY_TYPES = new Set([
  'Architectural and bespoke metalwork',
  'Subcontract welding and fabrication',
  'Pipe welding',
  'Aluminium or stainless steel work',
  'Industrial repair',
  'Hardfacing and coating',
  'Metal polishing',
  'Training and lessons',
  'Other',
]);

const ALLOWED_CONTACT_METHODS = new Set(['Phone', 'Email', 'Either']);

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

interface StoredEnquiry {
  reference: string;
  receivedAt: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  enquiryType: string;
  preferredContact: string;
  projectContext: string;
  description: string;
  attachmentMeta: {
    name: string;
    mimeType: string;
    sizeBytes: number;
  } | null;
}

// In-memory store and rate limiter (bounded to prevent unbounded memory growth)
const recentEnquiries: StoredEnquiry[] = [];
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 10;

  // Periodic cleanup of expired entries
  if (rateLimitMap.size > 500) {
    for (const [key, entry] of rateLimitMap.entries()) {
      if (entry.resetAt <= now) rateLimitMap.delete(key);
    }
  }

  const record = rateLimitMap.get(ip);
  if (!record || record.resetAt <= now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  record.count += 1;
  return record.count > maxRequests;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d+]/g, '');
  return digits.length >= 7 && digits.length <= 20;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Allow up to 8 MB JSON payload for optional base64 attachment up to 5 MB
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'HTDS Welding & Fabrications Ltd' });
  });

  app.post('/api/enquiries', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many enquiries submitted from this connection. Please call 07716 888716 or try again shortly.',
      });
      return;
    }

    const body = req.body;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid enquiry payload.' });
      return;
    }

    // Honeypot spam trap — bots filling hidden field get a silent 200 without storing
    const honeypot = sanitizeText(body.websiteUrl, 200);
    if (honeypot.length > 0) {
      res.status(200).json({
        ok: true,
        reference: 'HTDS-VERIFIED',
        deliveryMode: 'recorded',
      });
      return;
    }

    const fullName = sanitizeText(body.fullName, 120);
    const companyName = sanitizeText(body.companyName, 120);
    const email = sanitizeText(body.email, 254);
    const phone = sanitizeText(body.phone, 40);
    const enquiryType = sanitizeText(body.enquiryType, 80);
    const preferredContact = sanitizeText(body.preferredContact, 20);
    const projectContext = sanitizeText(body.projectContext, 240);
    const description = sanitizeText(body.description, 4000);

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) {
      fieldErrors.fullName = 'Please enter your full name.';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid telephone number.';
    }
    if (!ALLOWED_ENQUIRY_TYPES.has(enquiryType)) {
      fieldErrors.enquiryType = 'Please choose an enquiry type from the list.';
    }
    if (!ALLOWED_CONTACT_METHODS.has(preferredContact)) {
      fieldErrors.preferredContact = 'Please choose a preferred contact method.';
    }
    if (description.length < 15) {
      fieldErrors.description = 'Please include a short description of your project or requirement (at least 15 characters).';
    }

    let attachmentMeta: StoredEnquiry['attachmentMeta'] = null;
    if (body.attachment && typeof body.attachment === 'object') {
      const rawName = sanitizeText(body.attachment.name, 160).replace(/[^a-zA-Z0-9._ -]/g, '_');
      const mimeType = sanitizeText(body.attachment.mimeType, 80);
      const base64Data = typeof body.attachment.data === 'string' ? body.attachment.data : '';

      if (!ALLOWED_ATTACHMENT_TYPES.has(mimeType)) {
        fieldErrors.attachment = 'Attachments must be JPG, PNG, WebP, or PDF.';
      } else {
        const estimatedBytes = Math.floor((base64Data.length * 3) / 4);
        if (estimatedBytes > MAX_ATTACHMENT_BYTES) {
          fieldErrors.attachment = 'Attachment exceeds the 5 MB limit.';
        } else if (rawName.length > 0 && estimatedBytes > 0) {
          attachmentMeta = {
            name: rawName,
            mimeType,
            sizeBytes: estimatedBytes,
          };
        }
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        error: 'Please review the highlighted fields below.',
        fieldErrors,
      });
      return;
    }

    const reference = `HTDS-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: StoredEnquiry = {
      reference,
      receivedAt: new Date().toISOString(),
      fullName,
      companyName,
      email,
      phone,
      enquiryType,
      preferredContact,
      projectContext,
      description,
      attachmentMeta,
    };

    recentEnquiries.unshift(record);
    if (recentEnquiries.length > 100) {
      recentEnquiries.length = 100;
    }

    let deliveryMode: 'forwarded' | 'recorded' = 'recorded';
    const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim() || '';
    if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
      try {
        const forwardRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: process.env.ENQUIRY_TO_EMAIL || 'info@htdsweldingfabrications.com',
            enquiry: record,
          }),
        });
        if (forwardRes.ok) {
          deliveryMode = 'forwarded';
        }
      } catch {
        // Keep recorded state and do not leak internal webhook details to client
      }
    }

    res.status(201).json({
      ok: true,
      reference,
      deliveryMode,
      receivedAt: record.receivedAt,
    });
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
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HTDS Welding & Fabrications server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
