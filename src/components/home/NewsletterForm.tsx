"use client";

import { useState } from "react";
import { subscribeNewsletter } from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const result = await subscribeNewsletter(formData);
    setMessage(result.message);
    if (result.success) {
      const form = document.getElementById("newsletter-form") as HTMLFormElement;
      form?.reset();
    }
  }

  return (
    <div className="newsletter">
      <div className="icon-circle" style={{ marginBottom: 18 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16v12H4z" />
          <path d="M4 7l8 6 8-6" strokeLinejoin="round" />
        </svg>
      </div>
      <h3>كوني أول من يعرف</h3>
      <p>
        اشتركي في نشرتنا البريدية لتصلكِ أحدث العروض والمجموعات الحصرية أولًا
        بأول.
      </p>
      <form id="newsletter-form" className="newsletter-form" action={handleSubmit}>
        <input type="email" name="email" placeholder="بريدك الإلكتروني" required />
        <button className="btn btn-dark" type="submit">
          اشتركي
        </button>
      </form>
      {message && (
        <p style={{ marginTop: 12, fontSize: 14, color: "var(--pink-deep)" }}>
          {message}
        </p>
      )}
    </div>
  );
}
