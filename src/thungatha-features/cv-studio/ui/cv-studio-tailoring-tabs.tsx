import type { Dispatch, SetStateAction } from "react";

export function CvStudioTailoringTabs({
  mobileTab,
  setMobileTab,
}: {
  mobileTab: "edit" | "preview";
  setMobileTab: Dispatch<SetStateAction<"edit" | "preview">>;
}) {
  return (
<nav
  className="mb-3 grid shrink-0 grid-cols-2 gap-2 rounded-xl bg-panel-2 p-1 lg:hidden"
  aria-label="CV editor panels"
  role="tablist"
>
  <button
    type="button"
    id="cv-editor-tab-edit"
    role="tab"
    aria-selected={mobileTab === "edit"}
    aria-controls="cv-editor-panel-edit"
    onClick={() => setMobileTab("edit")}
    className={
      mobileTab === "edit"
        ? "rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
        : "rounded-lg px-3 py-2 text-sm text-fg-muted"
    }
  >
    Edit CV
  </button>
  <button
    type="button"
    id="cv-editor-tab-preview"
    role="tab"
    aria-selected={mobileTab === "preview"}
    aria-controls="cv-editor-panel-preview"
    onClick={() => setMobileTab("preview")}
    className={
      mobileTab === "preview"
        ? "rounded-lg bg-panel px-3 py-2 text-sm font-semibold text-fg shadow-sm"
        : "rounded-lg px-3 py-2 text-sm text-fg-muted"
    }
  >
    Preview CV
  </button>
</nav>
  );
}
