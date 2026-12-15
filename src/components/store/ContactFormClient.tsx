"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { ModernSelect } from "@/components/ui/ModernSelect";

const SUBJECT_OPTIONS = [
  { value: "Fragrance Consultation", label: "Fragrance Consultation" },
  { value: "Order Assistance", label: "Order Assistance" },
  { value: "Bespoke & Corporate Gifting", label: "Bespoke & Corporate Gifting" },
  { value: "Stockist / Wholesale Inquiry", label: "Stockist / Wholesale Inquiry" },
];

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Fragrance Consultation");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          subject: subject.trim() || "General Inquiry",
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Unable to send your message.");
      }

      toast.success("Message received by our concierge", {
        description: "We will reply to you shortly.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send message"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-sm border border-ivory-300 bg-ivory-50 p-6 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="font-display text-xl tracking-[0.16em] text-ink-900 uppercase">
          Send an Inquiry
        </h2>
        <p className="mt-1 font-serif text-base italic text-ink-500">
          Private consultations, bespoke gifting, or boutique orders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-ink-700 uppercase">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-sm border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-gold-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-ink-700 uppercase">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-sm border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-gold-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-ink-700 uppercase">
            Phone (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+90 555 ..."
            className="w-full rounded-sm border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-gold-500 focus:outline-none"
          />
        </div>
        <div>
          <ModernSelect
            label="Subject"
            value={subject}
            onChange={setSubject}
            options={SUBJECT_OPTIONS}
            theme="light"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-ink-700 uppercase">
          Message *
        </label>
        <textarea
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How may our concierge assist you?"
          className="w-full rounded-sm border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-gold-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-navy-950 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase transition hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
