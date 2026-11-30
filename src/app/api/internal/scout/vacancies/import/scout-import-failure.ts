import { NextResponse } from "next/server";

export function scoutImportFailure(error: unknown) {
  } catch (error) {
      const databaseError =
        error && typeof error === "object"
          ? (error as {
              code?: string;
              message?: string;
              details?: string;
              hint?: string;
            })
          : null;
      console.error("[Scout vacancy import] Persistence failed:", {
        errorName: error instanceof Error ? error.name : "unknown",
        code: databaseError?.code ?? null,
        message:
          databaseError?.message ??
          (error instanceof Error ? error.message : "Unknown error"),
        details: databaseError?.details ?? null,
        hint: databaseError?.hint ?? null,
      });
      return NextResponse.json(
        {
          error: "Thungatha could not persist the imported vacancies.",
          diagnostic: {
            code: databaseError?.code ?? null,
            message:
              databaseError?.message ??
              (error instanceof Error ? error.message : "Unknown error"),
            details: databaseError?.details ?? null,
            hint: databaseError?.hint ?? null,
          },
        },
        { status: 500 },
      );
    }
}
