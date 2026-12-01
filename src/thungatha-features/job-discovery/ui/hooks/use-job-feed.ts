import { useCallback, useLayoutEffect, useMemo } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Feed, Filters } from "../job-discovery-utils";
import { buildJobFeedParams } from "../job-discovery-utils";
import { refreshJobFeed } from "./refresh-job-feed";
import { readWorkspaceCache } from "@/lib/workspace-data-cache";

type CachedJobFeed = { feed: Feed; dismissedCount: number };
const JOB_FEED_CACHE_TTL = 45 * 1000;

export function useJobFeed(
  userId: string | null,
  enabled: boolean,
  page: number,
  category: string,
  filters: Filters,
  sortOrder: string,
  retryFeed: number,
  setFeed: Dispatch<SetStateAction<Feed | null>>,
  setDismissedCount: Dispatch<SetStateAction<number>>,
  setLoading: Dispatch<SetStateAction<boolean>>,
  setError: Dispatch<SetStateAction<string | null>>,
  setIsAuthenticated: Dispatch<SetStateAction<boolean>>,
  setSelectedId: Dispatch<SetStateAction<string | null>>,
) {
  const params = useMemo(
    () => buildJobFeedParams(page, category, filters, sortOrder),
    [page, category, filters, sortOrder],
  );
  const cacheKey = `job-feed:${params}`;
  const refreshFeed = useCallback(
    (signal: AbortSignal, background = false) =>
      refreshJobFeed({
        userId, params, cacheKey, page, category, filters, signal, background,
        setFeed, setDismissedCount, setLoading, setError, setIsAuthenticated, setSelectedId,
      }),
    [userId, params, cacheKey, page, category, filters, setFeed, setDismissedCount,
      setLoading, setError, setIsAuthenticated, setSelectedId],
  );

  useLayoutEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const cached = readWorkspaceCache<CachedJobFeed>(userId, cacheKey, JOB_FEED_CACHE_TTL);
    if (cached) {
      setFeed(cached.value.feed);
      setDismissedCount(cached.value.dismissedCount);
      setSelectedId((current) =>
        current && cached.value.feed.jobs.some((job) => job.id === current)
          ? current
          : (cached.value.feed.jobs[0]?.id ?? null),
      );
      setLoading(false);
      setError(null);
      if (cached.fresh && retryFeed === 0) return () => controller.abort();
    } else {
      setFeed(null);
      setSelectedId(null);
      setLoading(true);
      setError(null);
    }
    void Promise.resolve().then(() => refreshFeed(controller.signal, Boolean(cached)));
    return () => controller.abort();
  }, [refreshFeed, retryFeed, userId, enabled, cacheKey, setFeed, setDismissedCount,
    setSelectedId, setLoading, setError]);

  return { params };
}
