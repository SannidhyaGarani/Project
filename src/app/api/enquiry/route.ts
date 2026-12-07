import { NextRequest, NextResponse } from "next/server";

export interface EnquiryPayload {
  name: string;
  organisation: string;
  industry: string;
  product: string;
  quantity: string;
  city: string;
  message: string;
  /** Honeypot field — must stay empty */
  companyWebsite?: string;
  /** Elapsed milliseconds since the form mounted */
  elapsedMs?: number;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const history = (ipHits.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );
  if (history.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, history);
    return true;
  }
  history.push(now);
  ipHits.set(ip, history);
  return false;
}

function validateEnquiry(body: Partial<EnquiryPayload>): {
  valid: boolean;
  fieldErrors: Record<string, string>;
  spamReason?: string;
} {
  if (body.companyWebsite && body.companyWebsite.trim().length > 0) {
    return { valid: false, fieldErrors: {}, spamReason: "honeypot_triggered" };
  }

  if (typeof body.elapsedMs === "number" && body.elapsedMs < 1200) {
    return { valid: false, fieldErrors: {}, spamReason: "submitted_too_fast" };
  }

  const fieldErrors: Record<string, string> = {};
  const requiredFields: Array<[keyof EnquiryPayload, string, number]> = [
    ["name", "Please enter your full name.", 2],
    ["organisation", "Please enter your organisation name.", 2],
    ["industry", "Please select an industry.", 2],
    ["product", "Please select a product.", 2],
    ["quantity", "Please select an indicative quantity.", 2],
    ["city", "Please enter your city.", 2],
    ["message", "Please share a brief note about your packaging requirement.", 10],
  ];

  for (const [key, msg, minLen] of requiredFields) {
    const val = body[key];
    if (typeof val !== "string" || val.trim().length < minLen) {
      fieldErrors[key] = msg;
    }
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

/**
 * Documented Enquiry Backend Endpoint: POST /api/enquiry
 *
 * Connection instructions:
 * Set ENQUIRY_WEBHOOK_URL in your server environment (.env.local / hosting secrets)
 * to a CRM, Zapier/Make webhook, or mail-relay endpoint that accepts JSON POSTs.
 * Optional: set ENQUIRY_WEBHOOK_TOKEN for a Bearer Authorization header.
 *
 * If ENQUIRY_WEBHOOK_URL is not configured, this route intentionally returns 503
 * rather than simulating a false success.
 */
export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown-client";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message: "Too many enquiries sent in a short window. Please wait one minute or call us directly.",
      },
      { status: 429 }
    );
  }

  let body: Partial<EnquiryPayload>;
  try {
    body = (await request.json()) as Partial<EnquiryPayload>;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        message: "Invalid request payload.",
      },
      { status: 400 }
    );
  }

  const validation = validateEnquiry(body);
  if (validation.spamReason) {
    return NextResponse.json(
      {
        ok: false,
        code: "SPAM_REJECTED",
        message: "Submission blocked by spam protection check.",
      },
      { status: 400 }
    );
  }

  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please review the highlighted fields.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 422 }
    );
  }

  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message:
          "The enquiry server endpoint is ready, but ENQUIRY_WEBHOOK_URL is not configured yet. Please reach us directly on 72839 49621 or +91 70461 90435.",
      },
      { status: 503 }
    );
  }

  const outboundPayload = {
    source: "shrivana-eco-packaging-homepage",
    submittedAt: new Date().toISOString(),
    name: body.name!.trim(),
    organisation: body.organisation!.trim(),
    industry: body.industry!.trim(),
    product: body.product!.trim(),
    quantity: body.quantity!.trim(),
    city: body.city!.trim(),
    message: body.message!.trim(),
  };

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.ENQUIRY_WEBHOOK_TOKEN) {
      headers.Authorization = `Bearer ${process.env.ENQUIRY_WEBHOOK_TOKEN}`;
    }

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(outboundPayload),
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          message:
            "Our enquiry relay could not confirm delivery right now. Please try again or call us directly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Thank you. Your packaging enquiry has been delivered to Shrivana Eco Packaging.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "DELIVERY_FAILED",
        message:
          "Network timeout while forwarding your enquiry. Please call 72839 49621 or +91 70461 90435.",
      },
      { status: 502 }
    );
  }
}
