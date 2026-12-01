"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";

export function WorkspaceAuthModalGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const prompted = useRef(false);

  useEffect(() => {
    if (!isLoaded || isSignedIn || prompted.current) return;
    prompted.current = true;
    void openSignIn();
  }, [isLoaded, isSignedIn, openSignIn]);

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center text-sm text-fg-muted">
        Sign in to continue to your workspace.
      </div>
    );
  }

  return children;
}
