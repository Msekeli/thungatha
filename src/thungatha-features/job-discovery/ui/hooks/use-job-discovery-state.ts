import { useDiscoveryViewState } from "./use-discovery-view-state";
import { useDiscoveryFeedState } from "./use-discovery-feed-state";
import { useDiscoveryDecisionState } from "./use-discovery-decision-state";

export function useJobDiscoveryState(showProfileSetupPrompt: boolean, isSignedIn: boolean) {
  return {
    ...useDiscoveryViewState(showProfileSetupPrompt, isSignedIn),
    ...useDiscoveryFeedState(),
    ...useDiscoveryDecisionState(),
  };
}
