"use client";

import { useState } from "react";

interface FormField {
  id: string;
  label: string;
  name: string;
  type: string;
  placeholder?: string;
  required: boolean;
  options?: { label: string; value: string }[];
}

interface DynamicFormProps {
  form: {
    id: string;
    name: string;
    submitMessage?: string;
    redirectUrl?: string;
    submitAction?: string;
    fields: FormField[];
  };
  websiteId: string;
  className?: string;
  prefilledValues?: Record<string, string>;
}

export default function DynamicForm({ form, websiteId, className = "", prefilledValues }: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, string>>(prefilledValues ?? {});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    for (const field of form.fields) {
      if (field.required && !values[field.name]) {
        errs[field.name] = `${field.label} is required`;
      }
      if (field.type === "email" && values[field.name] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[field.name])) {
        errs[field.name] = "Invalid email address";
      }
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    setErrors({});

    try {
      const res = await fetch("/api/public/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId: form.id, websiteId, data: values }),
      });
      const d = await res.json();

      if (d.success) {
        if (d.data?.redirectUrl) {
          window.location.href = d.data.redirectUrl;
          return;
        }
        setSubmitted(true);
        setMessage(d.data?.message || form.submitMessage || "Thank you!");
      } else {
        setMessage(d.message || "Something went wrong. Please try again.");
      }
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className={`text-center py-4 ${className}`}>
        <div className="mb-3" style={{ fontSize: 48 }}>✅</div>
        <h4 className="fw-bold">{message}</h4>
      </div>
    );
  }

  const getOptions = (optionsField: any): { label: string; value: string }[] => {
    if (!optionsField) return [];
    if (typeof optionsField === "string") {
      try {
        const parsed = JSON.parse(optionsField);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return optionsField.split(",").map((o: string) => ({ label: o.trim(), value: o.trim() }));
      }
    }
    return Array.isArray(optionsField) ? optionsField : [];
  };

  return (
    <form onSubmit={handleSubmit} className={className} noValidate>
      {message && <div className="alert alert-danger mb-3">{message}</div>}
      {form.fields.map((field) => (
        <div key={field.id} className="mb-3">
          <label className="form-label fw-semibold">
            {field.label}
            {field.required && <span className="text-danger ms-1">*</span>}
          </label>
 
          {field.type === "textarea" ? (
            <textarea
              className={`form-control ${errors[field.name] ? "is-invalid" : ""}`}
              placeholder={field.placeholder}
              rows={4}
              value={values[field.name] ?? ""}
              onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
            />
          ) : field.type === "dropdown" ? (
            <select
              className={`form-select ${errors[field.name] ? "is-invalid" : ""}`}
              value={values[field.name] ?? ""}
              onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
            >
              <option value="">Select {field.label}</option>
              {getOptions(field.options).map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          ) : field.type === "checkbox" ? (
            <div>
              {getOptions(field.options).map((opt) => (
                <label key={opt.value} className="form-check">
                  <input className="form-check-input" type="checkbox" value={opt.value}
                    onChange={(e) => {
                      const current = (values[field.name] ?? "").split(",").filter(Boolean);
                      const next = e.target.checked ? [...current, opt.value] : current.filter((v) => v !== opt.value);
                      setValues({ ...values, [field.name]: next.join(",") });
                    }} />
                  <span className="form-check-label">{opt.label}</span>
                </label>
              ))}
            </div>
          ) : field.type === "radio" ? (
            <div>
              {getOptions(field.options).map((opt) => (
                <label key={opt.value} className="form-check">
                  <input className="form-check-input" type="radio" name={field.name} value={opt.value}
                    checked={values[field.name] === opt.value}
                    onChange={(e) => setValues({ ...values, [field.name]: e.target.value })} />
                  <span className="form-check-label">{opt.label}</span>
                </label>
              ))}
            </div>
          ) : field.type === "file" ? (
            <input
              className={`form-control ${errors[field.name] ? "is-invalid" : ""}`}
              type="file"
              onChange={(e) => setValues({ ...values, [field.name]: e.target.files?.[0]?.name ?? "" })}
            />
          ) : (
            <input
              className={`form-control ${errors[field.name] ? "is-invalid" : ""}`}
              type={field.type === "phone" ? "tel" : field.type}
              placeholder={field.placeholder}
              value={values[field.name] ?? ""}
              onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
            />
          )}

          {errors[field.name] && (
            <div className="invalid-feedback d-block">{errors[field.name]}</div>
          )}
        </div>
      ))}

      <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
        {submitting ? <><span className="spinner-border spinner-border-sm me-2" />Sending...</> : "Submit"}
      </button>
    </form>
  );
}
