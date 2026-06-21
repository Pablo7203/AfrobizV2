"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { NewsletterInterest } from "@/types/directus";

type NewsletterSignupProps = {
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
  inputId?: string;
  placeholder?: string;
  source?: string;
  interests?: NewsletterInterest[];
  compact?: boolean;
};

type SubmitState = {
  status: "idle" | "loading" | "success" | "error";
  message: string;
};

export function NewsletterSignup({
  className,
  inputClassName,
  buttonClassName,
  inputId,
  placeholder = "you@company.com",
  source = "website",
  interests = ["Business", "Technology", "Markets"],
  compact = false,
}: NewsletterSignupProps) {
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SubmitState>({
    status: "idle",
    message: "",
  });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source,
          interests,
          consent: true,
        }),
      });
      const result = (await response.json()) as { ok: boolean; message: string };

      setState({
        status: result.ok ? "success" : "error",
        message: result.message,
      });

      if (result.ok) setEmail("");
    } catch {
      setState({
        status: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <form className={cn("grid gap-3", className)} onSubmit={onSubmit}>
      <label className="sr-only" htmlFor={id}>
        Email address
      </label>
      <Input
        id={id}
        className={inputClassName}
        name="email"
        onChange={(event) => setEmail(event.target.value)}
        placeholder={placeholder}
        required
        type="email"
        value={email}
      />
      <Button
        className={buttonClassName}
        disabled={state.status === "loading"}
        type="submit"
        variant="signal"
      >
        {state.status === "loading" ? "Subscribing..." : "Subscribe"}
      </Button>
      {state.message ? (
        <p
          className={cn(
            compact ? "text-xs" : "text-sm",
            state.status === "success" ? "text-[#16A34A]" : "text-[#DC2626]",
          )}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
