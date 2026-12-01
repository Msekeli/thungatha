import { NextResponse } from "next/server";
import {
  enqueueVisibleJobAssessments,
  getJobAiTaskStatus,
  retryFailedJobAiTask,
  requeueCompletedJobAiTask,
} from "@/thungatha-features/job-discovery/server/job-ai-queue";

export async function queueMatchAssessment(input: {
  userId: string;
  jobId: string;
  profileVersion: number;
  contextHash: string;
}) {
  const taskInput = input;
  let taskStatus = await getJobAiTaskStatus(taskInput);
  if (!taskStatus) {
    await enqueueVisibleJobAssessments(input.userId, [input.jobId]);
    taskStatus = await getJobAiTaskStatus(taskInput);
  } else if (taskStatus === "failed") {
    const retried = await retryFailedJobAiTask(taskInput);
    taskStatus = retried ? "pending" : await getJobAiTaskStatus(taskInput);
  } else if (taskStatus === "completed") {
    const requeued = await requeueCompletedJobAiTask(taskInput);
    taskStatus = requeued ? "pending" : await getJobAiTaskStatus(taskInput);
  }
  if (taskStatus === "unavailable") {
    return NextResponse.json({ status: "unavailable", assessment: null });
  }
  if (taskStatus === "pending" || taskStatus === "processing") {
    return NextResponse.json({ status: taskStatus, assessment: null }, { status: 202 });
  }
  if (taskStatus === "completed") {
    return NextResponse.json(
      { status: "completed_without_assessment", assessment: null },
      { status: 409 },
    );
  }
  return NextResponse.json({ status: "not_queued", assessment: null }, { status: 409 });
}
