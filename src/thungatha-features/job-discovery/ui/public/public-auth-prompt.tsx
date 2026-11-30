"use client";

import { useId, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { AnchoredPopover } from "@/components/ui/anchored-popover";
import { Button } from "@/components/ui/button";
import { PublicAuthActions } from "./public-auth-actions";

type Props = {
  configured: boolean;
  children: ReactNode;
  title?: string;
  description?: string;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  triggerClassName?: string;
  onPromptAction?: () => void;
};

export function PublicAuthPrompt({
  configured,
  children,
  title = "Make this job search yours",
  description = "Sign in or create a free account to use this feature and keep your job search organised.",
  side = "bottom",
  align = "start",
  sideOffset = 8,
  triggerClassName = "inline-flex",
  onPromptAction,
}: Props) {
  const [anchorEl, setAnchorEl] = useState<HTMLSpanElement | null>(null);
  const promptId = useId();
  const closePrompt = () => setAnchorEl(null);
  const handlePromptAction = () => {
    closePrompt();
    onPromptAction?.();
  };

  return (
    <>
      <span
        className={triggerClassName}
        onClick={(event) =>
          setAnchorEl((current) =>
            current === event.currentTarget ? null : event.currentTarget,
          )
        }
      >
        {children}
      </span>
      <AnchoredPopover
        open={Boolean(anchorEl)}
        anchor={anchorEl}
        side={side}
        align={align}
        sideOffset={sideOffset}
        onClose={closePrompt}
        label={title}
        className="relative w-[min(340px,calc(100vw-24px))] rounded-lg border border-line bg-panel p-4 pr-12 text-fg shadow-xl"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-2"
          aria-label="Close message"
          onClick={closePrompt}
        >
          <X size={16} />
        </Button>
        <h2 id={`${promptId}-title`} className="m-0 text-base font-bold">
          {title}
        </h2>
        <p
          id={`${promptId}-description`}
          className="mb-0 mt-2 text-sm text-fg-muted"
        >
          {description}
        </p>
        <PublicAuthActions configured={configured} onAction={handlePromptAction} />

      </AnchoredPopover>
    </>
  );
}
