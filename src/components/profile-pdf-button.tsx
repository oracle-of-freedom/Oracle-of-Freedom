"use client";

/** Opens the browser print dialog; A4 PDF comes from the print stylesheet. */
export function ProfilePdfButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="profile-no-print inline-flex min-h-11 items-center rounded-full border border-ink/20 bg-white px-5 text-sm font-medium text-ink transition hover:border-ember hover:text-ember"
      onClick={() => window.print()}
    >
      {label}
    </button>
  );
}
