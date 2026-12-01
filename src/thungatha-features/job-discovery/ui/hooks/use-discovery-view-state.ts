import { useState } from "react";
import { EMPTY_FILTERS, type Filters } from "../job-discovery-utils";

export function useDiscoveryViewState(showPrompt: boolean, isSignedIn: boolean) {
  const [profileSetupPrompt, setProfileSetupPrompt] = useState(showPrompt);
  const [profileSetupAnchorEl, setProfileSetupAnchorEl] = useState<HTMLElement | null>(null);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [category, setCategory] = useState("new");
  const [sortOrder, setSortOrder] = useState("relevance");
  const [userSignedIn, setUserSignedIn] = useState(isSignedIn);
  return {
    profileSetupPrompt, setProfileSetupPrompt, profileSetupAnchorEl, setProfileSetupAnchorEl,
    draft, setDraft, filters, setFilters, page, setPage, mobileDetail, setMobileDetail,
    category, setCategory, sortOrder, setSortOrder, userSignedIn, setUserSignedIn,
  };
}
