import { NextResponse } from "next/server";

export function scoutImportFailure(error: unknown) {
  const databaseError =
    error && typeof error === "object"
      ? (error as {
          code?: string;
          message?: string;
          details?: string;
          hint?: string;
        })
      : null;
  const message =
    databaseError?.message ??
    (error instanceof Error ? error.message : "Unknown error");
  const diagnostic = {
    code: databaseError?.code ?? null,
    message,
    details: databaseError?.details ?? null,
    hint: databaseError?.hint ?? null,
  };
  console.error("[Scout vacancy import] Persistence failed:", {
    errorName: error instanceof Error ? error.name : "unknown",
    ...diagnostic,
  });
  return NextResponse.json(
    {
      error: "Thungatha could not persist the imported vacancies.",
      diagnostic,
    },
    { status: 500 },
  );
}
