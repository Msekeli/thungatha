import { NextResponse } from "next/server";
import {
  enqueueVisibleJobAssessments,
  getJobAiTaskStatus,
  requeueCompletedJobAiTask,
} from "@/thungatha-features/job-discovery/server/job-ai-queue";

export async function getMatchAssessmentQueueResponse(input: {
  userId: string;
  jobId: string;
  profileVersion: number;
  contextHash: string;
}) {
  const taskInput = {
    userId: input.userId,
    jobId: input.jobId,
    profileVersion: input.profileVersion,
    contextHash: input.contextHash,
  };
  let taskStatus = await getJobAiTaskStatus(taskInput);
  if (taskStatus === "completed") {
    const requeued = await requeueCompletedJobAiTask(taskInput);
    taskStatus = requeued ? "pending" : await getJobAiTaskStatus(taskInput);
  }
  if (!taskStatus) {
    await enqueueVisibleJobAssessments(input.userId, [input.jobId]);
    taskStatus = "pending";
  }
  if (taskStatus === "completed") taskStatus = "failed";
  if (taskStatus === "unavailable") {
    return NextResponse.json({ status: "unavailable", assessment: null });
  }
  return NextResponse.json({
    status: taskStatus === "failed" ? "failed" : "pending",
    assessment: null,
  });
}
