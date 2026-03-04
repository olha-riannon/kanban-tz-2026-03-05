<template>
  <div class="project-tasks">
    <div class="header">
      <h2>Завдання проєкту: {{ project?.name }}</h2>

      <div class="view-switch">
        <button
          @click="viewMode = 'table'"
          :class="{ active: viewMode === 'table' }"
        >
          Таблиця
        </button>
        <button
          @click="viewMode = 'kanban'"
          :class="{ active: viewMode === 'kanban' }"
        >
          Канбан
        </button>
      </div>

      <button @click="showModal = true">Додати завдання</button>
    </div>

    <TaskTable
      v-if="viewMode === 'table'"
      :tasks="projectTasks"
      :users="users"
      @update-tasks="updateTasks"
    />

    <TaskKanban
      v-else
      :tasks="projectTasks"
      :users="users"
      @update-tasks="updateTasks"
    />

    <NewTaskModal
      v-if="showModal"
      :users="users"
      @save="addTask"
      @close="showModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useProjectsStore } from "../stores/projects";
import { useTasksStore } from "../stores/tasks";
import TaskTable from "./TaskTable.vue";
import TaskKanban from "./TaskKanban.vue";
import NewTaskModal from "./NewTaskModal.vue";

import type { Task, Project } from "@/types/types";

const route = useRoute();
const projectsStore = useProjectsStore();
const tasksStore = useTasksStore();

const projectId = Number(route.params.id);

// --- Project ---
const project = computed<Project | undefined>(() =>
  projectsStore.projects.find((p) => p.id === projectId),
);

// --- Tasks for this project ---
const projectTasks = computed<Task[]>(() =>
  tasksStore.tasks.filter((t) => t.projectId === projectId),
);

// --- Fetch data on mount ---
onMounted(() => {
  projectsStore.fetchProjects();
  tasksStore.fetchTasks();
});

// --- Modal & view mode ---
const showModal = ref(false);
const viewMode = ref<"table" | "kanban">(
  (localStorage.getItem(`project-${projectId}-view`) as "table" | "kanban") ||
    "table",
);
watch(viewMode, (val) =>
  localStorage.setItem(`project-${projectId}-view`, val),
);

const users = ref<string[]>(["Alice", "Bob", "Charlie"]);

// --- Add task ---
async function addTask(taskData: {
  name: string;
  assignee?: string;
  status: Task["status"];
  dueDate: string;
}) {
  if (!project.value) return;

  const task: Task = {
    id: Date.now(),
    projectId: project.value.id,
    ...taskData,
  };

  try {
    await tasksStore.addTask(task);
  } catch (err) {
    console.error("Cannot add task:", err);
  }

  showModal.value = false;
}

// --- Update tasks from table/kanban ---
async function updateTasks(updatedTasks: Task[]) {
  try {
    for (const task of updatedTasks) {
      await tasksStore.updateTask(task.id, task);
    }
  } catch (err) {
    console.error("Cannot update tasks:", err);
  }
}
</script>

<style scoped>
.project-tasks .header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}
.view-switch button.active {
  font-weight: bold;
}
</style>
