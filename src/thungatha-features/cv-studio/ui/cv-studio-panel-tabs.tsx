import type { Dispatch, SetStateAction } from "react";

export function CvStudioPanelTabs({
  mobileTab,
  setMobileTab,
}: {
  mobileTab: "details" | "preview";
  setMobileTab: Dispatch<SetStateAction<"details" | "preview">>;
}) {
  return (
<nav
  className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-panel-2 p-1 lg:hidden"
  aria-label="Job and CV panels"
>
  <button
    type="button"
    role="tab"
    aria-selected={mobileTab === "details"}
    onClick={() => setMobileTab("details")}
    className={
      mobileTab === "details"
        ? "min-h-11 rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
        : "min-h-11 rounded-lg px-3 py-2 text-sm text-fg-muted"
    }
  >
    Job details
  </button>
  <button
    type="button"
    role="tab"
    aria-selected={mobileTab === "preview"}
    onClick={() => setMobileTab("preview")}
    className={
      mobileTab === "preview"
        ? "min-h-11 rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
        : "min-h-11 rounded-lg px-3 py-2 text-sm text-fg-muted"
    }
  >
    CV preview
  </button>
</nav>
  );
}
