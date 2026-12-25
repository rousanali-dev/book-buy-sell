import { NextResponse } from "next/server";
import { requireOwnerAdmin } from "@/lib/auth/admin-guard";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "application/pdf",
]);

const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request) {
  const guard = await requireOwnerAdmin();
  if (!guard.allowed) {
    return NextResponse.json(
      { error: "Owner admin access with verified 2FA (AAL2) is required.", reason: guard.reason },
      { status: guard.reason === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const body = (await request.json()) as {
      filename?: string;
      contentType?: string;
      sizeBytes?: number;
    };

    if (!body.filename || !body.contentType || typeof body.sizeBytes !== "number") {
      return NextResponse.json({ error: "Missing upload metadata" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(body.contentType)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
    }
    if (body.sizeBytes <= 0 || body.sizeBytes > MAX_BYTES) {
      return NextResponse.json({ error: "File size must be between 1 byte and 25 MB" }, { status: 413 });
    }

    const safeName = body.filename
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);

    const bucket = body.contentType.startsWith("video/") ? "courses" : "covers";
    const storagePath = `${bucket}/${Date.now()}-${safeName}`;

    return NextResponse.json({
      accepted: true,
      bucket,
      storagePath,
      maxBytes: MAX_BYTES,
    });
  } catch {
    return NextResponse.json({ error: "Invalid upload payload" }, { status: 400 });
  }
}
