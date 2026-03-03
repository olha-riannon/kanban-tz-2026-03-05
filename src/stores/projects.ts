import api from "@/api/api";
import type { Project } from "@/types/types";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useProjectsStore = defineStore("projects", () => {
  const projects = ref<Project[]>([]);

  // --- Fetch all projects ---
  async function fetchProjects() {
    try {
      const { data } = await api.get<Project[]>("/projects");
      projects.value = data;
    } catch (err) {
      console.error("Cannot fetch projects:", err);
    }
  }

  // --- Add new project ---
  async function addProject(project: Project) {
    try {
      const { data } = await api.post<Project>("/projects", project);
      projects.value.push(data);
    } catch (err) {
      console.error("Cannot add project:", err);
    }
  }

  // --- Update existing project ---
  async function updateProject(id: number, updated: Partial<Project>) {
    try {
      const { data } = await api.patch<Project>(`/projects/${id}`, updated);
      const index = projects.value.findIndex((p) => p.id === id);
      if (index !== -1) projects.value[index] = data;
    } catch (err) {
      console.error("Cannot update project:", err);
    }
  }

  // --- Delete project ---
  async function deleteProject(id: number) {
    try {
      await api.delete(`/projects/${id}`);
      projects.value = projects.value.filter((p) => p.id !== id);
    } catch (err) {
      console.error("Cannot delete project:", err);
    }
  }

  // --- Optional: find single project ---
  function getProjectById(id: number) {
    return projects.value.find((p) => p.id === id);
  }

  // --- Initialize store ---
  fetchProjects();

  return {
    projects,
    fetchProjects,
    addProject,
    updateProject,
    deleteProject,
    getProjectById,
  };
});
