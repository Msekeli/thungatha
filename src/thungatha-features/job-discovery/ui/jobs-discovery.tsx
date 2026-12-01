"use client";

import type { ReactNode } from "react";
import { ClerkJobsDiscovery, JobsDiscoveryCore } from "./jobs-discovery-core";

export default function JobsDiscovery({
  configured,
  showProfileSetupPrompt = false,
  workspaceLeadingColumn,
}: {
  configured: boolean;
  showProfileSetupPrompt?: boolean;
  workspaceLeadingColumn?: ReactNode;
}) {
  if (configured) {
    return (
      <ClerkJobsDiscovery
        showProfileSetupPrompt={showProfileSetupPrompt}
        workspaceLeadingColumn={workspaceLeadingColumn}
      />
    );
  }
  return (
    <JobsDiscoveryCore
      configured={false}
      isSignedIn={false}
      userId={null}
      authReady
      showProfileSetupPrompt={showProfileSetupPrompt}
      workspaceLeadingColumn={workspaceLeadingColumn}
    />
  );
}
