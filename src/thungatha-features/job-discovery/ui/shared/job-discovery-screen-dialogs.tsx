import { JobDiscoveryDialogs } from "../authenticated/job-discovery-dialogs";
import { shown } from "../job-discovery-utils";
import type { useJobDiscoveryState } from "../hooks/use-job-discovery-state";
import type { useJobDiscoveryController } from "../hooks/use-job-discovery-controller";

type State = ReturnType<typeof useJobDiscoveryState>;
type Controller = ReturnType<typeof useJobDiscoveryController>;

export function JobDiscoveryScreenDialogs({
  state: s,
  controller: c,
  routerPushProfile,
}: {
  state: State;
  controller: Controller;
  routerPushProfile: () => void;
}) {
  return (
<JobDiscoveryDialogs
  profileSetupPrompt={s.profileSetupPrompt}
  setProfileSetupPrompt={s.setProfileSetupPrompt}
  profileSetupAnchorEl={s.profileSetupAnchorEl}
  setProfileSetupAnchorEl={s.setProfileSetupAnchorEl}
  routerPushProfile={routerPushProfile}
  matchOpen={s.matchOpen}
  setMatchOpen={s.setMatchOpen}
  matchAnchorEl={s.matchAnchorEl}
  matchJobId={s.selectedId}
  applicationPromptAnchorEl={s.applicationPromptAnchorEl}
  showApplicationPrompt={c.showApplicationPrompt}
  stateBusy={s.stateBusy}
  jobTitle={c.selectedDetail?.title ?? ""}
  employer={shown(c.selectedDetail?.employer_name)}
  onCloseApplicationPrompt={c.workspaceActions.dismissAppliedPrompt}
  onConfirmApplied={() => void c.confirmApplied()}
  pendingDismissJob={s.pendingDismissJob}
  onCloseDismissDialog={c.workspaceActions.closeDismissDialog}
  onConfirmDismiss={(scope) =>
    void c.workspaceActions.confirmDismissJob(scope)
  }
/>
  );
}
