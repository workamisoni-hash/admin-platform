"use client";

import { useState } from "react";

interface Props {
  jobId: string;
  websiteId: string;
  jobTitle: string;
}

export default function JobApplyForm({ jobId, websiteId, jobTitle }: Props) {
  const [values, setValues] = useState({ name: "", email: "", phone: "", coverLetter: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, websiteId, ...values }),
      });
      const d = await res.json();
      if (d.success) {
        setSubmitted(true);
      } else {
        setError(d.message || "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-4">
        <div style={{ fontSize: 48 }}>✅</div>
        <h5 className="fw-bold mt-3">Application Submitted!</h5>
        <p className="text-muted">Thank you for applying for <strong>{jobTitle}</strong>. We'll be in touch soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <div className="alert alert-danger mb-3">{error}</div>}

      <div className="mb-3">
        <label className="form-label fw-semibold">Full Name <span className="text-danger">*</span></label>
        <input className="form-control" type="text" required placeholder="Your full name"
          value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold">Email Address <span className="text-danger">*</span></label>
        <input className="form-control" type="email" required placeholder="your@email.com"
          value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold">Phone Number</label>
        <input className="form-control" type="tel" placeholder="+1 (555) 000-0000"
          value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
      </div>

      <div className="mb-4">
        <label className="form-label fw-semibold">Cover Letter</label>
        <textarea className="form-control" rows={5} placeholder="Tell us why you're a great fit..."
          value={values.coverLetter} onChange={(e) => setValues({ ...values, coverLetter: e.target.value })} />
      </div>

      <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
        {submitting ? <><span className="spinner-border spinner-border-sm me-2" />Submitting...</> : "Submit Application"}
      </button>
    </form>
  );
}
