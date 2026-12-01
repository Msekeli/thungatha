import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button, ButtonLink } from "@/components/ui/button";

export function PublicAuthActions({
  configured,
  onAction,
}: {
  configured: boolean;
  onAction: () => void;
}) {
  return (
<div className="mt-4 flex flex-wrap gap-2">
  {configured ? (
    <>
      <SignInButton mode="modal" fallbackRedirectUrl="/?welcome=1">
        <Button
          size="sm"
          variant="outline"
          onClick={onAction}
        >
          Sign in
        </Button>
      </SignInButton>
      <SignUpButton mode="modal" fallbackRedirectUrl="/?welcome=1">
        <Button
          size="sm"
          variant="primary"
          onClick={onAction}
        >
          Create free account
        </Button>
      </SignUpButton>
    </>
  ) : (
    <>
      <ButtonLink
        href="/?auth=setup"
        size="sm"
        variant="outline"
        onClick={onAction}
      >
        Sign in
      </ButtonLink>
      <ButtonLink
        href="/?auth=setup"
        size="sm"
        variant="primary"
        onClick={onAction}
      >
        Create free account
      </ButtonLink>
    </>
  )}
</div>
  );
}
