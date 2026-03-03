import type { Project } from "@/types/types";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useProjectsStore = defineStore("projects", () => {
  const projects = ref<Project[]>([]);

  function addProject(project: Project) {
    projects.value.push(project);
    saveProjects();
  }

  function saveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects.value));
  }

  function loadProjects() {
    const data = localStorage.getItem("projects");
    if (data) projects.value = JSON.parse(data);
  }

  loadProjects();

  return { projects, addProject, loadProjects, saveProjects };
});
