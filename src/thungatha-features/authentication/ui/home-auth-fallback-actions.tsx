import { ButtonLink } from "@/components/ui/button";

type Variant = "nav" | "hero" | "cta";

export function HomeAuthFallbackActions({
  variant,
  size,
  signUpLabel,
  signInVariant,
}: {
  variant: Variant;
  size: "sm" | "lg";
  signUpLabel: string;
  signInVariant: "ghost" | "secondary";
}) {
  return (<div
        className={
          variant === "nav" ? "flex items-center gap-1" : "flex flex-col gap-3"
        }
      >
        <div
          className={
            variant === "nav"
              ? "flex flex-nowrap items-center gap-1"
              : "flex flex-wrap gap-2"
          }
        >
          <ButtonLink
            href="/?auth=setup"
            variant="primary"
            size={size}
            className={
              variant === "nav"
                ? "h-9 rounded-md bg-public-action-bg px-4 text-xs font-semibold text-public-action-fg shadow-none"
                : ""
            }
          >
            {signUpLabel}
          </ButtonLink>
          <ButtonLink
            href="/?auth=setup"
            variant={signInVariant}
            size={size}
            className={
              variant === "nav"
                ? "h-9 rounded-md border border-[var(--th-accent-on-navy)] px-3 text-xs font-semibold text-[var(--th-accent-on-navy)] hover:bg-[var(--th-nav-active-bg)] hover:text-[var(--th-accent-on-navy)]"
                : ""
            }
          >
            Sign in
          </ButtonLink>
        </div>

        {variant === "hero" ? (
          <p className="max-w-lg rounded-panel border border-line bg-panel px-5 py-4 text-detail text-fg-muted">
            Sign in will be available after Clerk is configured. Copy the
            required values from <code>.env.example</code> into your local
            environment.
          </p>
        ) : null}
      </div>
  );
}
