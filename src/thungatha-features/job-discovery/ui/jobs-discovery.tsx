"use client";

import type { ReactNode } from "react";
import { JobsDiscoveryCore } from "./jobs-discovery-core";

export default function JobsDiscovery({
  configured,
  showProfileSetupPrompt = false,
  workspaceLeadingColumn,
}: {
  configured: boolean;
  showProfileSetupPrompt?: boolean;
  workspaceLeadingColumn?: ReactNode;
}) {
  return (
    <JobsDiscoveryCore
      configured={configured}
      showProfileSetupPrompt={showProfileSetupPrompt}
      workspaceLeadingColumn={workspaceLeadingColumn}
    />
  );
}
