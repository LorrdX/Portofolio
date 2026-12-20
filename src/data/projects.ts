export type ProjectCategory = "WEB" | "AUTOMATION" | "GAME" | "NETWORKING";
export type ProjectStatus = "LIVE" | "COMPLETED" | "DEVLOG" | "WIP";

export interface ProjectItem {
  id: string;
  code: string; // contoh format: "No. 01"
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  year: string;
  stack: string[];
  summary: string; // ringkasan singkat untuk slot daftar
  highlights: string[]; // poin teknis untuk panel detail lurus
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
}

export const projects: ProjectItem[] = [];
