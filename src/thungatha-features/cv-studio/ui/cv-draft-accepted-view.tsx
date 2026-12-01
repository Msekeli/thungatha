import { Button } from "@/components/ui/button";

export function CvDraftAcceptedView({
  onReturn,
}: {
  onReturn: () => void;
}) {
  return (
    <section className="flex min-h-[280px] flex-col justify-center rounded-2xl border border-line bg-panel p-5 text-fg shadow-sm sm:p-6">
      <header className="border-b border-line pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent-text">
          CV Studio
        </p>
        <h2 className="mt-1 text-xl font-bold sm:text-2xl">Your CV is ready</h2>
        <p className="mt-2 text-sm text-fg-muted">
          Your tailored CV has been accepted and saved. Review the updated CV in the preview panel.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <span aria-hidden="true">✓</span> Accepted and saved
        </p>
      </header>
      <div className="pt-5">
        <Button type="button" variant="outline" onClick={onReturn}>
          Back to job details
        </Button>
      </div>
    </section>
  );
}
