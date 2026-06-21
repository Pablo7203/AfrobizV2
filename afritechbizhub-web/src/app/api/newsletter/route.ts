import { NextResponse } from "next/server";

import { subscribeToNewsletter } from "@/lib/directus/mutations";
import type { NewsletterInterest } from "@/types/directus";

type NewsletterPayload = {
  email?: string;
  firstName?: string;
  interests?: NewsletterInterest[];
  source?: string;
  consent?: boolean;
};

export async function POST(request: Request) {
  let payload: NewsletterPayload;

  try {
    payload = (await request.json()) as NewsletterPayload;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Please submit a valid newsletter form." },
      { status: 400 },
    );
  }

  const result = await subscribeToNewsletter({
    email: payload.email ?? "",
    firstName: payload.firstName,
    interests: payload.interests,
    source: payload.source ?? "website",
    consent: Boolean(payload.consent),
  });

  return NextResponse.json(result, { status: result.ok ? 201 : 400 });
}
