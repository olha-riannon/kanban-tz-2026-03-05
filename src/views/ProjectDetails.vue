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
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useProjectsStore } from "../stores/projects";
import dayjs from "dayjs";
import "dayjs/locale/uk";

import TaskTable from "./TaskTable.vue";
import TaskKanban from "./TaskKanban.vue";
import NewTaskModal from "./NewTaskModal.vue";

interface Task {
  id: number;
  name: string;
  assignee?: string;
  status: "To do" | "In progress" | "Done";
  dueDate: string;
}

interface Project {
  id: number;
  name: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
}

const route = useRoute();
const router = useRouter();
const projectsStore = useProjectsStore();

const projectId = Number(route.params.id);

// Choice of project from store
const project = computed<Project | undefined>(() => {
  const p = projectsStore.projects.find((p) => p.id === projectId);
  if (!p) return undefined;
  return {
    ...p,
    updatedAt: (p as any).updatedAt || p.createdAt,
  };
});

// Common array of tasks for table and kanban
const tasks = ref<Task[]>([]);

// Array of users
const users = ref<string[]>(["Alice", "Bob", "Charlie"]);

// Add task modal
const showModal = ref(false);

// Viewing mode: table/kanban
const viewMode = ref<"table" | "kanban">(
  (localStorage.getItem("taskViewMode") as "table" | "kanban") || "table",
);
watch(viewMode, (val) => localStorage.setItem("taskViewMode", val));

watch(
  project,
  (p) => {
    if (p) {
      tasks.value = [...p.tasks];
    }
  },
  { immediate: true },
);

// Adding a new task
function addTask(taskData: {
  name: string;
  assignee?: string;
  status: Task["status"];
  dueDate: string;
}) {
  const task: Task = { id: Date.now(), ...taskData };

  const updatedTasks = [...tasks.value, task];

  updateTasks(updatedTasks);

  showModal.value = false;
}

// Updates from table/kanban
function updateTasks(newTasks: Task[]) {
  tasks.value = newTasks;

  const projectIndex = projectsStore.projects.findIndex(
    (p) => p.id === projectId,
  );

  // --- if project exists
  if (projectIndex !== -1 && projectsStore.projects[projectIndex]) {
    projectsStore.projects[projectIndex]!.tasks = [...newTasks];
    projectsStore.saveProjects();
  }
}

// Date formation
const formatDate = (date: string) =>
  dayjs(date).locale("uk").format("DD.MM.YYYY");

// Return to previous page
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
