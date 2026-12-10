import { NextResponse } from "next/server";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { Resend } from "resend";

let schemaReady: Promise<unknown> | undefined;

function ensureSchema(sql: NeonQueryFunction<false, false>) {
  schemaReady ??= sql.transaction([
    sql`SELECT pg_advisory_xact_lock(66104112)`,
    sql`CREATE TABLE IF NOT EXISTS portfolio_inquiries (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
      email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
      message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 5000),
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
  ]).catch((error: unknown) => {
    schemaReady = undefined;
    throw error;
  });
  return schemaReady;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Invalid form submission." }, { status: 400 });
    }

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        {
          success: false,
          error: "Please complete all fields.",
        },
        { status: 400 }
      );
    }

    if (name.length > 160 || email.length > 254 || message.length > 5000) {
      return NextResponse.json(
        { success: false, error: "Please shorten the form fields and try again." },
        { status: 400 },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      console.error("Portfolio contact database is not configured.");
      return NextResponse.json(
        { success: false, error: "Server configuration error." },
        { status: 503 },
      );
    }

    const sql = neon(databaseUrl);
    await ensureSchema(sql);
    await sql`INSERT INTO portfolio_inquiries (name, email, message)
      VALUES (${name}, ${email}, ${message})`;
    console.info("Portfolio contact inquiry stored.");

    const notificationFailed = () =>
      NextResponse.json(
        { success: true, warning: "Message saved, but email notification failed." },
        { status: 201 },
      );
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("Portfolio contact email is not configured.");
      return notificationFailed();
    }

    const resend = new Resend(resendApiKey);
    // Escape user input before inserting into HTML
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    // Send email notification
    // TEMPORARY TEST SETUP:
    // Resend currently only allows your account email as recipient.
    const { error: emailError } = await resend.emails.send({
      from: "STR Portfolio <onboarding@resend.dev>",
      to: ["tatxtsunode@gmail.com"],
      replyTo: email,
      subject: `New STR Portfolio Inquiry from ${name}`,
      html: `
        <div
          style="
            font-family: Arial, Helvetica, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            padding: 32px;
            background: #f8f7f3;
            color: #222;
          "
        >
          <h1 style="margin: 0 0 24px; font-size: 24px;">
            New Portfolio Inquiry
          </h1>

          <div
            style="
              background: #ffffff;
              border: 1px solid #e5e1d8;
              border-radius: 10px;
              padding: 24px;
            "
          >
            <p>
              <strong>Name / Property</strong><br />
              ${safeName}
            </p>

            <p>
              <strong>Email</strong><br />
              ${safeEmail}
            </p>

            <p>
              <strong>Message</strong><br />
              ${safeMessage}
            </p>
          </div>

          <p
            style="
              margin-top: 24px;
              color: #777;
              font-size: 13px;
            "
          >
            Sent from your STR portfolio website.
          </p>
        </div>
      `,
    }).catch(() => ({ error: { name: "transport_error" } }));

    if (emailError) {
      console.error("Portfolio contact notification failed:", emailError.name);
      return notificationFailed();
    }

    console.info("Portfolio contact notification accepted.");

    return NextResponse.json(
      {
        success: true,
      },
      { status: 201 }
    );
  } catch {
    console.error("Portfolio contact storage failed.");

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
