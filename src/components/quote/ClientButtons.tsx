"use client";

import { useActionState, useState } from "react";
import { approveQuote, markQuoteSent, sendQuoteToCustomer, type ApproveState, type SendState } from "@/app/actions/quotes";

/**
 * Opens the phone's messaging app with the customer's number and the quote
 * message prefilled, and marks the quote as sent. No SMS service needed:
 * the text goes out from the owner's own phone.
 */
export function TextQuoteForm({ quoteId, phone, message }: { quoteId: string; phone: string; message: string }) {
  const [state, action, pending] = useActionState<SendState, FormData>(markQuoteSent, {});
  const digits = phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `+1${digits}` : digits.length === 11 && digits.startsWith("1") ? `+${digits}` : digits ? `+${digits}` : "";
  const href = `sms:${number}?&body=${encodeURIComponent(message)}`;
  return (
    <form
      action={action}
      className="flex flex-col gap-2"
      onSubmit={() => {
        if (number) window.location.href = href;
      }}
    >
      <input type="hidden" name="quoteId" value={quoteId} />
      <button type="submit" className="btn btn-primary" disabled={pending || !number} data-sms={href}>
        {pending ? "Opening…" : "Text quote to customer"}
      </button>
      {!number && <p className="text-xs text-mist-dim">No customer phone on this quote.</p>}
      {state.ok && <p className="text-xs text-holly">Messages opened with the quote. Status set to “Sent”.</p>}
      {state.error && <p className="text-xs text-ember">{state.error}</p>}
    </form>
  );
}

export function PrintButton() {
  return (
    <button type="button" className="btn btn-ghost print:hidden" onClick={() => window.print()}>
      Print / save PDF
    </button>
  );
}

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.prompt("Copy this link", url);
        }
      }}
    >
      {copied ? "Copied!" : "Copy customer link"}
    </button>
  );
}

export function SendEmailForm({ quoteId, hasEmail }: { quoteId: string; hasEmail: boolean }) {
  const [state, action, pending] = useActionState<SendState, FormData>(sendQuoteToCustomer, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="quoteId" value={quoteId} />
      <button type="submit" className="btn btn-ghost" disabled={pending || !hasEmail}>
        {pending ? "Sending…" : "Email quote to customer"}
      </button>
      {!hasEmail && <p className="text-xs text-mist-dim">No customer email on this quote.</p>}
      {state.ok && <p className="text-xs text-holly">Sent. Status set to “Sent”.</p>}
      {state.error && <p className="text-xs text-ember">{state.error}</p>}
    </form>
  );
}

export function ApproveForm({ quoteId, customerName }: { quoteId: string; customerName: string }) {
  const [state, action, pending] = useActionState<ApproveState, FormData>(approveQuote, {});
  if (state.ok) {
    return (
      <div className="card border-holly/40 bg-holly/10 p-6 text-center" role="status">
        <p className="text-xl font-semibold">Approved. Thank you!</p>
        <p className="mt-2 text-sm text-mist-dim">We&apos;ll text you shortly to collect the deposit and lock in your install date.</p>
      </div>
    );
  }
  return (
    <form action={action} className="card p-6 print:hidden">
      <input type="hidden" name="quoteId" value={quoteId} />
      <p className="text-lg font-semibold">Lock in your install date</p>
      <p className="mt-1 text-sm text-mist-dim">
        Type your name to approve. We&apos;ll text you for the 50% deposit, hold your date, and every guarantee above applies.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input className="input" name="approverName" placeholder={customerName} required aria-label="Your name" />
        <button type="submit" className="btn btn-primary shrink-0" disabled={pending}>
          {pending ? "Approving…" : "Approve quote"}
        </button>
      </div>
      {state.error && (
        <p className="mt-3 text-sm text-ember" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
