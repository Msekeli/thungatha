import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { JobUndoNotice, type UndoAction } from "./job-undo-notice";

export type JobUndoAction = UndoAction | null;

type Props = {
  isAuthenticated: boolean;
  undoAction: JobUndoAction;
  stateBusy: boolean;
  onUndo: () => void;
  onDismissUndo: () => void;
  stateMessage: string | null;
  onDismissMessage: () => void;
  stateError: string | null;
  onDismissError: () => void;
};

export function JobDiscoveryFeedback(props: Props) {
  return (
    <>
      {!props.isAuthenticated && (
        <div className="th-jobs-auth-notice" role="status">
          <p>Your session has expired. Sign in again to browse job listings.</p>
          <SignInButton mode="modal">
            <Button variant="secondary" size="sm">Sign in</Button>
          </SignInButton>
        </div>
      )}
      {props.undoAction && (
        <JobUndoNotice
          action={props.undoAction}
          busy={props.stateBusy}
          onUndo={props.onUndo}
          onDismiss={props.onDismissUndo}
        />
      )}
      {props.stateMessage && !props.undoAction && (
        <Toast
          message={props.stateMessage}
          tone="success"
          onDismiss={props.onDismissMessage}
        />
      )}
      {props.stateError && (
        <Toast
          message={props.stateError}
          tone="error"
          onDismiss={props.onDismissError}
        />
      )}
    </>
  );
}
