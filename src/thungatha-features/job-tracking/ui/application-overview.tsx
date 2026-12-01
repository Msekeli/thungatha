"use client";

import { BriefcaseBusiness, CalendarClock, Send, Trophy } from "lucide-react";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";
import { ApplicationStatCard } from "./application-stat-card";
import { PipelineOverview } from "./pipeline-overview";
import { UpcomingActions } from "./upcoming-actions";

type Props = {
  applications: ApplicationRecord[];
  countFor: (status: ApplicationStatus) => number;
  onFilter: (status: ApplicationStatus) => void;
  onOpen: (application: ApplicationRecord) => void;
};

export function ApplicationOverview({ applications, countFor, onFilter, onOpen }: Props) {
  const stats = [
    { label: "Total applications", value: applications.length, description: "All roles you have recorded", icon: BriefcaseBusiness },
    { label: "Awaiting response", value: countFor("Submitted") + countFor("Under review"), description: "Submitted or under review", icon: Send },
    { label: "Interviews", value: countFor("Interview"), description: "Applications at interview stage", icon: CalendarClock },
    { label: "Offers received", value: countFor("Offer"), description: "Offers that need your attention", icon: Trophy },
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain pr-1">
      <section className="grid shrink-0 gap-2 sm:grid-cols-2 xl:grid-cols-4" aria-label="Application overview">
        {stats.map((item) => <ApplicationStatCard key={item.label} {...item} />)}
      </section>
      <PipelineOverview applications={applications} countFor={countFor} onSelect={onFilter} />
      <UpcomingActions applications={applications} onOpen={onOpen} />
    </div>
  );
}
