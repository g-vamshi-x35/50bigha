import "server-only";
import { str } from "./api";
import { STAGE_LABELS } from "./constants";
import type { BuilderProject, ProjectStage } from "@/types";

export type ProjectFields = Pick<
  BuilderProject,
  "title" | "stage" | "location" | "priceRange" | "description" | "completionYear"
>;

export function parseProjectForm(form: FormData): { fields?: ProjectFields; error?: string } {
  const fields: ProjectFields = {
    title: str(form, "title", 120),
    stage: str(form, "stage") as ProjectStage,
    location: str(form, "location", 120),
    priceRange: str(form, "priceRange", 60),
    description: str(form, "description", 3000),
    completionYear: str(form, "completionYear", 4),
  };
  if (fields.title.length < 3) return { error: "Enter the project name." };
  if (!(fields.stage in STAGE_LABELS)) return { error: "Choose the project stage." };
  if (!fields.location) return { error: "Enter the project location." };
  if (fields.description.length < 20) return { error: "Describe the project in at least 20 characters." };
  if (fields.completionYear && !/^(19|20)\d\d$/.test(fields.completionYear)) {
    return { error: "Completion year should look like 2025." };
  }
  return { fields };
}
