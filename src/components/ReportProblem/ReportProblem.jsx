import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { local } from "../../utils/storage";
import { useToast } from "../ui/toastContext";
import PageHeader from "../ui/PageHeader";
import Button from "../ui/Button";

// There's no reports endpoint in the API, so reports are kept in this browser only
const STORAGE_KEY = "problem_reports";

const CATEGORIES = [
  { value: "bug", label: "Something isn't working" },
  { value: "content", label: "Inappropriate content or user" },
  { value: "account", label: "Account or login" },
  { value: "suggestion", label: "Suggestion" },
  { value: "other", label: "Other" },
];

const schema = zod.object({
  category: zod.string().min(1, "Please choose a category"),
  subject: zod.string().trim().min(3, "Subject must be at least 3 characters").max(100, "Keep the subject under 100 characters"),
  details: zod.string().trim().min(10, "Please describe the problem (at least 10 characters)").max(1000, "Keep it under 1000 characters"),
});

const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value)?.label || value;

export default function ReportProblem() {
  const toast = useToast();
  const [reports, setReports] = useState(() => local.get(STORAGE_KEY, []));
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { category: "", subject: "", details: "" },
    resolver: zodResolver(schema),
  });

  const onSubmit = (values) => {
    const report = {
      id: crypto.randomUUID(),
      ...values,
      createdAt: new Date().toISOString(),
    };
    const updated = [report, ...reports];
    if (!local.set(STORAGE_KEY, updated)) {
      toast.error("Couldn't save the report in this browser.");
      return;
    }
    setReports(updated);
    setSubmitted(true);
    reset();
    setTimeout(() => setSubmitted(false), 4000);
  };

  const inputClass = (field) =>
    `w-full bg-surface-muted border rounded-xl px-4 py-3 text-sm outline-none transition-colors ${
      errors[field] ? "border-red-400 focus:border-red-500" : "border-line focus:border-primary"
    }`;

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-regular fa-flag"
        iconClassName="bg-red-50 dark:bg-red-950/40 text-red-400"
        title="Report a Problem"
        subtitle="Tell us what went wrong"
      />

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="bg-surface rounded-card shadow-sm border border-line p-6 flex flex-col gap-5">
        {submitted && (
          <div role="status" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary-soft text-primary-ink border border-primary-line text-sm font-bold">
            <i className="fa-solid fa-circle-check" aria-hidden="true" />
            Thanks! Your report was saved.
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="report-category" className="text-sm font-bold text-ink-soft">Category</label>
          <select id="report-category" {...register("category")} className={inputClass("category")}>
            <option value="">Choose a category...</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs font-semibold text-red-500">{errors.category.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="report-subject" className="text-sm font-bold text-ink-soft">Subject</label>
          <input id="report-subject" {...register("subject")} placeholder="Short summary of the problem" className={inputClass("subject")} />
          {errors.subject && <p className="text-xs font-semibold text-red-500">{errors.subject.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="report-details" className="text-sm font-bold text-ink-soft">Details</label>
          <textarea
            id="report-details"
            rows={5}
            {...register("details")}
            placeholder="What happened? What did you expect to happen?"
            className={`${inputClass("details")} resize-y`}
          />
          {errors.details && <p className="text-xs font-semibold text-red-500">{errors.details.message}</p>}
        </div>

        <p className="text-xs text-ink-faint">Please don't include passwords or other private information.</p>

        <Button type="submit" icon="fa-regular fa-paper-plane" className="self-start">
          Submit report
        </Button>
      </form>

      {/* Previous reports */}
      {reports.length > 0 && (
        <section className="bg-surface rounded-card shadow-sm border border-line p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-ink-faint mb-4">Your reports ({reports.length})</h2>
          <ul className="flex flex-col gap-3 list-none p-0 m-0">
            {reports.map((report) => (
              <li key={report.id} className="border border-line rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-ink">{report.subject}</p>
                  <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-full bg-surface-muted text-ink-muted">
                    {categoryLabel(report.category)}
                  </span>
                </div>
                <p className="text-sm text-ink-soft mt-1 whitespace-pre-wrap break-words">{report.details}</p>
                <p className="text-xs text-ink-faint mt-2">{new Date(report.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
