import { useRef, useState } from "react";
import type { Feed, Job } from "../job-discovery-utils";

export function useDiscoveryFeedState() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [dismissedCount, setDismissedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryFeed, setRetryFeed] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Job | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [retryDetail, setRetryDetail] = useState(0);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  return {
    feed, setFeed, dismissedCount, setDismissedCount, loading, setLoading,
    error, setError, retryFeed, setRetryFeed, selectedId, setSelectedId,
    detail, setDetail, detailLoading, setDetailLoading, detailError, setDetailError,
    retryDetail, setRetryDetail, loadMoreRef,
  };
}
