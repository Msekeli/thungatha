import type { Dispatch, SetStateAction } from "react";
import { readWorkspaceCache, writeWorkspaceCache } from "@/lib/workspace-data-cache";
import type { Feed, Filters } from "../job-discovery-utils";
import { buildJobFeedParams } from "../job-discovery-utils";
import { JobFeedRequestError, requestJobFeed } from "../request-job-feed";

type CachedJobFeed = { feed: Feed; dismissedCount: number };
const JOB_FEED_CACHE_TTL = 45 * 1000;

type RefreshArgs = {
  userId: string | null;
  params: string;
  cacheKey: string;
  page: number;
  category: string;
  filters: Filters;
  signal: AbortSignal;
  background?: boolean;
  setFeed: Dispatch<SetStateAction<Feed | null>>;
  setDismissedCount: Dispatch<SetStateAction<number>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setIsAuthenticated: Dispatch<SetStateAction<boolean>>;
  setSelectedId: Dispatch<SetStateAction<string | null>>;
};

export async function refreshJobFeed(args: RefreshArgs): Promise<void> {
  const { userId, params, cacheKey, page, category, filters, signal } = args;
  const background = Boolean(args.background);
  if (!background) {
    args.setLoading(true);
    args.setError(null);
  }
  try {
    const data = await requestJobFeed(params, signal);
    args.setIsAuthenticated(true);
    args.setFeed(data);
    const cached = readWorkspaceCache<CachedJobFeed>(userId, cacheKey, JOB_FEED_CACHE_TTL);
    writeWorkspaceCache(userId, cacheKey, {
      feed: data,
      dismissedCount: cached?.value.dismissedCount ?? 0,
    });
    if (data.jobs.some((job) => job.matchStatus === "processing")) {
      window.setTimeout(() => {
        if (!signal.aborted) void refreshJobFeed({ ...args, background: true });
      }, 60_000);
    }
    args.setSelectedId((current) =>
      current && data.jobs.some((job) => job.id === current)
        ? current
        : (data.jobs[0]?.id ?? null),
    );
    if (category === "dismissed") {
      args.setDismissedCount(data.total);
      writeWorkspaceCache(userId, cacheKey, { feed: data, dismissedCount: data.total });
    } else if (page === 1) {
      void requestJobFeed(buildJobFeedParams(1, "dismissed", filters), signal)
        .then((dismissedFeed) => {
          if (!signal.aborted) {
            args.setDismissedCount(dismissedFeed.total);
            writeWorkspaceCache(userId, cacheKey, {
              feed: data,
              dismissedCount: dismissedFeed.total,
            });
          }
        })
        .catch(() => undefined);
    }
  } catch (reason) {
    if (reason instanceof Error && reason.name === "AbortError") return;
    if (background) {
      window.setTimeout(() => {
        if (!signal.aborted) void refreshJobFeed({ ...args, background: true });
      }, 60_000);
      return;
    }
    args.setFeed(null);
    if (reason instanceof JobFeedRequestError) {
      args.setIsAuthenticated(reason.status !== 401);
    }
    args.setError(reason instanceof JobFeedRequestError
      ? reason.message
      : "Could not reach Job Discovery. Check your connection and retry.");
  } finally {
    if (!signal.aborted && !background) args.setLoading(false);
  }
}
