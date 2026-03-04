import { defineStore } from "pinia";
import api from "@/api/api";
import type { Task } from "@/types/types";
import { ref } from "vue";

export const useTasksStore = defineStore("tasks", () => {
  const tasks = ref<Task[]>([]);

  // --- Fetch all tasks ---
  async function fetchTasks() {
    try {
      const { data } = await api.get<Task[]>("/tasks");
      tasks.value = data;
    } catch (err) {
      console.error("Cannot fetch tasks:", err);
    }
  }

  // --- Add a new task ---
  async function addTask(task: Task) {
    try {
      const { data } = await api.post<Task>("/tasks", task);
      tasks.value.push(data);
    } catch (err) {
      console.error("Cannot add task:", err);
    }
  }

  // --- Update existing task ---
  async function updateTask(id: number, updated: Partial<Task>) {
    try {
      const { data } = await api.patch<Task>(`/tasks/${id}`, updated);
      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) tasks.value[index] = data;
    } catch (err) {
      console.error("Cannot update task:", err);
    }
  }

  // --- Delete task ---
  async function deleteTask(id: number) {
    try {
      await api.delete(`/tasks/${id}`);
      tasks.value = tasks.value.filter((t) => t.id !== id);
    } catch (err) {
      console.error("Cannot delete task:", err);
    }
  }

  // --- Get tasks by projectId ---
  function getTasksByProject(projectId: string) {
    return tasks.value.filter((t) => String(t.projectId) === projectId);
  }

  // --- Initialize store ---
  fetchTasks();

  return {
    tasks,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    getTasksByProject,
  };
});
