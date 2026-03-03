<template>
  <div class="project-details">
    <div v-if="!project" class="not-found">Проєкт не знайдено</div>

    <div v-else class="content">
      <div class="header">
        <h1>{{ project.name }}</h1>
        <span :class="['status', project.status]">{{ project.status }}</span>
      </div>

      <div class="section">
        <h3>Опис</h3>
        <p>{{ project.description || "–" }}</p>
      </div>

      <div class="section grid">
        <div>
          <h4>Дата створення</h4>
          <p>{{ formatDate(project.createdAt) }}</p>
        </div>
        <div>
          <h4>Оновлено</h4>
          <p>{{ formatDate(project.updatedAt) }}</p>
        </div>
        <div>
          <h4>Кількість завдань</h4>
          <p>{{ tasks.length }}</p>
        </div>
      </div>

      <div class="section view-switch">
        <button
          :class="{ active: viewMode === 'table' }"
          @click="viewMode = 'table'"
        >
          Таблиця
        </button>
        <button
          :class="{ active: viewMode === 'kanban' }"
          @click="viewMode = 'kanban'"
        >
          Kanban
        </button>
      </div>

      <div class="section">
        <button @click="showModal = true">Додати завдання</button>
      </div>

      <TaskTable
        v-if="viewMode === 'table'"
        :tasks="tasks"
        :users="users"
        @update-tasks="updateTasks"
      />

      <TaskKanban
        v-if="viewMode === 'kanban'"
        :tasks="tasks"
        :users="users"
        @update-tasks="updateTasks"
      />

      <NewTaskModal
        v-if="showModal"
        :users="users"
        @save="addTask"
        @close="showModal = false"
      />

      <div class="actions">
        <button @click="goBack">Назад</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useProjectsStore } from "../stores/projects";
import TaskTable from "./TaskTable.vue";
import TaskKanban from "./TaskKanban.vue";
import NewTaskModal from "./NewTaskModal.vue";
import dayjs from "dayjs";
import "dayjs/locale/uk";

import type { Task, Project } from "@/types/types";

const route = useRoute();
const router = useRouter();
const projectsStore = useProjectsStore();

const projectId = Number(route.params.id);

// --- Users ---
const users = ref<string[]>(["Alice", "Bob", "Charlie"]);

// --- Modal & view mode ---
const showModal = ref(false);
const viewMode = ref<"table" | "kanban">(
  (localStorage.getItem("taskViewMode") as "table" | "kanban") || "table",
);
watch(viewMode, (val) => localStorage.setItem("taskViewMode", val));

// --- Computed project from store ---
const project = computed<Project | undefined>(() =>
  projectsStore.projects.find((p) => p.id === projectId),
);

// --- Tasks ref ---
const tasks = ref<Task[]>([]);

// --- Sync tasks when project changes ---
watch(
  project,
  (p) => {
    if (p) {
      tasks.value = [...p.tasks];
    }
  },
  { immediate: true },
);

// --- Add new task ---
async function addTask(taskData: {
  name: string;
  assignee?: string;
  status: Task["status"];
  dueDate: string;
}) {
  if (!project.value) return;

  const task: Task = { id: Date.now(), ...taskData };
  const updatedTasks = [...tasks.value, task];

  // Update locally
  tasks.value = updatedTasks;

  // Update API
  try {
    await projectsStore.updateProject(project.value.id, {
      tasks: updatedTasks,
    });
  } catch (err) {
    console.error("Cannot update tasks:", err);
  }

  showModal.value = false;
}

// --- Update tasks from Kanban/Table ---
async function updateTasks(newTasks: Task[]) {
  if (!project.value) return;

  tasks.value = newTasks;

  try {
    await projectsStore.updateProject(project.value.id, { tasks: newTasks });
  } catch (err) {
    console.error("Cannot update tasks:", err);
  }
}

// --- Format date ---
const formatDate = (date?: string) =>
  date ? dayjs(date).locale("uk").format("DD.MM.YYYY") : "–";

// --- Go back ---
const goBack = () => router.back();
</script>

<style scoped>
.project-details {
  max-width: 800px;
  margin: 40px auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  text-transform: capitalize;
}

.status.active {
  background: #e0f7ec;
  color: #0a7f42;
}

.status.completed {
  background: #e3e8ff;
  color: #2c3eaa;
}

.section {
  margin-top: 24px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 20px;
}

.actions {
  margin-top: 32px;
}

.view-switch {
  margin: 20px 0;
}

.view-switch button {
  margin-right: 10px;
}

.view-switch .active {
  font-weight: bold;
}
</style>
