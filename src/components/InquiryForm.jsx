import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const endpoint = import.meta.env.VITE_FORM_ENDPOINT?.trim();

export default function InquiryForm({ compact = false }) {
  const [searchParams] = useSearchParams();
  const requestedProject = searchParams.get("project") || "";
  const isScreener = searchParams.get("request") === "screener";
  const [status, setStatus] = useState(
    endpoint
      ? ""
      : "Form delivery is not configured in this build. You can email info@excelmedia.in directly.",
  );
  const [statusType, setStatusType] = useState(endpoint ? "" : "notice");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = {};
    const name = form.elements.namedItem("name");
    const emailField = form.elements.namedItem("email");
    const brief = form.elements.namedItem("brief");

    if (!name.value.trim()) nextErrors.name = "Enter your name.";
    if (!emailField.value.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (emailField.validity.typeMismatch) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!brief.value.trim()) nextErrors.brief = "Add a short project brief.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = form.elements.namedItem(Object.keys(nextErrors)[0]);
      firstInvalid.focus();
      setStatusType("error");
      setStatus("Please check the fields marked below.");
      return;
    }

    if (!endpoint) {
      setStatusType("error");
      setStatus(
        "This form is not connected yet. Your brief was not sent. Email info@excelmedia.in to reach the team.",
      );
      return;
    }

    setSending(true);
    setStatus("");
    setStatusType("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      if (!response.ok) {
        throw new Error(`The form endpoint returned ${response.status}. Please try again or email info@excelmedia.in.`);
      }
      form.reset();
      setErrors({});
      setStatusType("success");
      setStatus("Your brief has been sent to Excel Media.");
    } catch (error) {
      setStatusType("error");
      setStatus(
        error instanceof Error
          ? error.message
          : "The brief could not be sent. Please email info@excelmedia.in.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      className={`inquiry-form${compact ? " inquiry-form--compact" : ""}`}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="form-grid">
        <label className="form-field">
          <span>Name <span aria-hidden="true">*</span></span>
          <input
            name="name"
            autoComplete="name"
            required
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby="name-error"
          />
          <span className="field-error" id="name-error">{errors.name || ""}</span>
        </label>
        <label className="form-field">
          <span>Email <span aria-hidden="true">*</span></span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby="email-error"
          />
          <span className="field-error" id="email-error">{errors.email || ""}</span>
        </label>
        <label className="form-field">
          <span>Phone</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className="form-field">
          <span>Organisation</span>
          <input name="organisation" autoComplete="organization" />
        </label>
        <label className="form-field form-field--full">
          <span>Project type</span>
          <select name="projectType" defaultValue="">
            <option value="">Choose a project type</option>
            <option>Feature film</option>
            <option>Episodic series or documentary</option>
            <option>Commercial or branded content</option>
            <option>Other production</option>
          </select>
        </label>
        <label className="form-field form-field--full">
          <span>{isScreener ? "Screener request and brief" : "Brief note"} <span aria-hidden="true">*</span></span>
          <textarea
            name="brief"
            rows={compact ? 3 : 5}
            required
            aria-invalid={errors.brief ? "true" : undefined}
            aria-describedby="brief-error"
            defaultValue={
              requestedProject
                ? `I'm requesting a screener link for ${requestedProject}. `
                : ""
            }
          />
          <span className="field-error" id="brief-error">{errors.brief || ""}</span>
        </label>
      </div>
      <div className="form-actions">
        <button className="button button--primary" type="submit" disabled={sending}>
          {sending ? "Sending brief" : "Send project brief"}
          {!sending && <ArrowUpRight size={18} aria-hidden="true" />}
        </button>
        <p>Name, email and brief note are required.</p>
      </div>
      <p className={`form-status form-status--${statusType || "default"}`} role="status" aria-live="polite">
        {status}
      </p>
      <input type="hidden" name="_subject" value="Excel Media project inquiry" />
    </form>
  );
}
