"use client";

import { useState, useTransition } from "react";
import { submitContactMessage } from "@/app/actions/contact";

export function ContactForm() {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await submitContactMessage(formData);
      setMessage({
        type: result.success ? "success" : "error",
        text: result.message,
      });
      if (result.success) form.reset();
    });
  }

  return (
    <form className="form-card contact-form" onSubmit={handleSubmit} noValidate>
      <h3>أرسلي رسالة</h3>
      <p className="contact-form-lead">
        املئي النموذج وسنرد عليكِ في أقرب وقت ممكن.
      </p>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="full_name">الاسم الكامل *</label>
          <input
            id="full_name"
            name="full_name"
            required
            placeholder="اسمكِ الكامل"
            disabled={isPending}
          />
        </div>
        <div className="field">
          <label htmlFor="email">البريد الإلكتروني *</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="example@email.com"
            dir="ltr"
            disabled={isPending}
          />
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="phone">رقم الهاتف</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="01xxxxxxxxx"
            dir="ltr"
            disabled={isPending}
          />
        </div>
        <div className="field">
          <label htmlFor="subject">الموضوع *</label>
          <select id="subject" name="subject" required defaultValue="" disabled={isPending}>
            <option value="" disabled>
              اختاري الموضوع
            </option>
            <option value="استفسار عام">استفسار عام</option>
            <option value="طلب / شحن">طلب / شحن</option>
            <option value="استرجاع / استبدال">استرجاع / استبدال</option>
            <option value="شراكة متجر">شراكة متجر</option>
            <option value="أخرى">أخرى</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">الرسالة *</label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="اكتبي رسالتكِ هنا..."
          disabled={isPending}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {isPending ? "جارٍ الإرسال..." : "إرسال الرسالة"}
      </button>

      {message && (
        <p
          className={`contact-form-feedback${message.type === "error" ? " is-error" : ""}`}
          role="status"
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
