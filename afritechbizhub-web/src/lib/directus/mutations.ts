import { DirectusApiError, directusFetch } from "@/lib/directus/client";
import type {
  ContactMessageInput,
  DirectusMutationResult,
  DirectusSingleResponse,
  NewsletterSubscriptionInput,
} from "@/types/directus";

function cleanString(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function mutationErrorMessage(error: unknown, duplicateMessage: string) {
  if (error instanceof DirectusApiError && error.status === 403) {
    return "This form is not available right now. Please try again later.";
  }

  if (error instanceof DirectusApiError && error.status === 400) {
    return duplicateMessage;
  }

  return "Something went wrong. Please try again.";
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function subscribeToNewsletter(
  data: NewsletterSubscriptionInput,
): Promise<DirectusMutationResult> {
  const email = data.email.trim().toLowerCase();
  if (!email || !isValidEmail(email)) {
    return {
      ok: false,
      message: "Please enter a valid email address.",
    };
  }

  if (!data.consent) {
    return {
      ok: false,
      message: "Please confirm consent before subscribing.",
    };
  }

  try {
    await directusFetch<DirectusSingleResponse<{ id: string }>>(
      "/items/newsletter_subscribers",
      {},
      {
        method: "POST",
        body: JSON.stringify({
          email,
          first_name: cleanString(data.first_name ?? data.firstName),
          last_name: cleanString(data.last_name ?? data.lastName),
          source: cleanString(data.source) ?? "website",
          interests: data.interests ?? [],
          consent: data.consent,
        }),
      },
    );

    return {
      ok: true,
      message: "You're subscribed. Welcome to Afritechbizhub.",
    };
  } catch (error) {
    return {
      ok: false,
      message: mutationErrorMessage(error, "This email may already be subscribed."),
    };
  }
}

export async function submitContactMessage(
  data: ContactMessageInput,
): Promise<DirectusMutationResult> {
  try {
    await directusFetch<DirectusSingleResponse<{ id: string }>>(
      "/items/contact_messages",
      {},
      {
        method: "POST",
        body: JSON.stringify({
          full_name: data.fullName.trim(),
          email: data.email.trim().toLowerCase(),
          company: cleanString(data.company),
          subject: data.subject.trim(),
          message: data.message.trim(),
          source: cleanString(data.source) ?? "website",
        }),
      },
    );

    return {
      ok: true,
      message: "Thanks. Your message has been sent.",
    };
  } catch (error) {
    return {
      ok: false,
      message: mutationErrorMessage(error, "Please check the required fields and try again."),
    };
  }
}
