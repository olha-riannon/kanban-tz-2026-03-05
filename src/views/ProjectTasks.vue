<template>
  <div class="project-tasks">
    <div class="header">
      <h2>Завдання проєкту: {{ project.name }}</h2>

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
      :tasks="tasks"
      @updateTasks="tasks = $event"
    />

    <TaskKanban v-else :tasks="tasks" @updateTasks="tasks = $event" />

    <NewTaskModal
      v-if="showModal"
      :users="users"
      @save="addTask"
      @close="showModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useProjectsStore } from "../stores/projects";
import TaskTable from "./TaskTable.vue";
import TaskKanban from "./TaskKanban.vue";
import NewTaskModal from "./NewTaskModal.vue";

const route = useRoute();
const projectsStore = useProjectsStore();

const projectId = Number(route.params.id);
const project = projectsStore.projects.find((p) => p.id === projectId);
if (!project) throw new Error("Проєкт не знайдено");

// Common set of tasks for both modes
const tasks = ref([...project.tasks]);

// Saving the selected mode
const viewMode = ref(
  localStorage.getItem(`project-${projectId}-view`) || "table",
);
watch(viewMode, (val) =>
  localStorage.setItem(`project-${projectId}-view`, val),
);

const showModal = ref(false);
const users = ref<string[]>(["Alice", "Bob", "Charlie"]);

// Adding a new task
function addTask(newTask: any) {
  tasks.value.push(newTask);
  showModal.value = false;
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
