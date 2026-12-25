import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json({
        verified: true,
        mode: "sandbox_preview",
        paymentId: body.razorpay_payment_id ?? `pay_MLSandbox_${Date.now()}`,
      });
    }

    if (
      !body.razorpay_order_id ||
      !body.razorpay_payment_id ||
      !body.razorpay_signature
    ) {
      return NextResponse.json(
        { verified: false, error: "Missing payment verification fields" },
        { status: 400 },
      );
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
      .digest("hex");

    const providedBuf = Buffer.from(body.razorpay_signature, "utf8");
    const expectedBuf = Buffer.from(expected, "utf8");

    const match =
      providedBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(providedBuf, expectedBuf);

    if (!match) {
      return NextResponse.json(
        { verified: false, error: "Signature mismatch" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      verified: true,
      mode: "razorpay_live",
      paymentId: body.razorpay_payment_id,
    });
  } catch {
    return NextResponse.json({ verified: false, error: "Verification error" }, { status: 400 });
  }
}
