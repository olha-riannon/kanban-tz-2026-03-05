<template>
  <div class="project-details">
    <h1>Проєкти</h1>

    <!-- Filters -->
    <div class="filters">
      <input v-model="filterName" placeholder="Пошук за назвою" />
      <select v-model="filterStatus">
        <option value="">Всі статуси</option>
        <option value="Active">Active</option>
        <option value="Completed">Completed</option>
      </select>
    </div>

    <button @click="showModal = true">Додати проєкт</button>

    <p class="table-hint">Натисніть на заголовок колонки, щоб відсортувати</p>

    <table class="projects-table">
      <thead>
        <tr>
          <th :style="{ width: columnWidths.id + 'px' }">
            <div
              class="th-content sortable"
              @click="sortBy('id')"
              title="Сортувати"
            >
              ID
              <span class="sort-icon">
                {{ sortKey === "id" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th :style="{ width: columnWidths.name + 'px' }">
            <div
              class="th-content sortable"
              @click="sortBy('name')"
              title="Сортувати"
            >
              Назва
              <span class="sort-icon">
                {{ sortKey === "name" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th :style="{ width: columnWidths.tasks + 'px' }">
            <div
              class="th-content sortable"
              @click="sortBy('tasks')"
              title="Сортувати"
            >
              Кількість завдань
              <span class="sort-icon">
                {{ sortKey === "tasks" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th :style="{ width: columnWidths.status + 'px' }">
            <div class="th-content">Статус</div>
          </th>

          <th :style="{ width: columnWidths.createdAt + 'px' }">
            <div class="th-content">Дата створення</div>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="project in filteredAndSortedProjects"
          :key="project.id"
          @click="goToProject(project.id)"
          class="clickable-row"
        >
          <td>{{ project.id }}</td>
          <td>{{ project.name }}</td>
          <td>{{ getTaskCount(project.id) }}</td>
          <td>{{ project.status }}</td>
          <td>
            {{ dayjs(project.createdAt).locale("uk").format("DD.MM.YYYY") }}
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Новий проєкт</h3>

        <input v-model="newProjectName" placeholder="Назва проєкту" />

        <textarea
          v-model="newProjectDescription"
          placeholder="Опис проєкту"
        ></textarea>

        <div class="modal-actions">
          <button @click="addProject">Зберегти</button>
          <button @click="showModal = false">Відмінити</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useProjectsStore } from "../stores/projects";
import { useTasksStore } from "../stores/tasks";
import type { Project } from "@/types/types";
import dayjs from "dayjs";
import "dayjs/locale/uk";

export default defineComponent({
  setup() {
    const projectsStore = useProjectsStore();
    const tasksStore = useTasksStore();
    projectsStore.fetchProjects();
    tasksStore.fetchTasks();

    const router = useRouter();

    const showModal = ref(false);
    const newProjectName = ref("");
    const newProjectDescription = ref("");

    const filterName = ref("");
    const filterStatus = ref("");

    const columnWidths = ref({
      id: 80,
      name: 200,
      tasks: 160,
      status: 120,
      createdAt: 200,
    });
    const sortKey = ref<keyof Project | "tasks" | null>(null);
    const sortAsc = ref(true);

    function sortBy(key: keyof Project | "tasks") {
      if (sortKey.value === key) {
        sortAsc.value = !sortAsc.value;
      } else {
        sortKey.value = key;
        sortAsc.value = true;
      }
    }

    function getTaskCount(projectId: number) {
      return tasksStore.tasks.filter((t) => t.projectId === projectId).length;
    }

    const filteredAndSortedProjects = computed(() => {
      let projects = [...projectsStore.projects];

      // --- filters ---
      if (filterName.value) {
        projects = projects.filter((p) =>
          p.name.toLowerCase().includes(filterName.value.toLowerCase()),
        );
      }

      if (filterStatus.value) {
        projects = projects.filter((p) => p.status === filterStatus.value);
      }

      // --- sort ---
      if (sortKey.value !== null) {
        const key = sortKey.value;
        projects.sort((a, b) => {
          let aValue: any = a[key as keyof Project];
          let bValue: any = b[key as keyof Project];

          if (key === "tasks") {
            aValue = getTaskCount(a.id);
            bValue = getTaskCount(b.id);
          }

          if (typeof aValue === "string" && typeof bValue === "string") {
            return sortAsc.value
              ? aValue.localeCompare(bValue)
              : bValue.localeCompare(aValue);
          }

          return sortAsc.value ? aValue - bValue : bValue - aValue;
        });
      }

      return projects;
    });

    function addProject() {
      if (!newProjectName.value) return;

      const project: Project = {
        id: Date.now(),
        name: newProjectName.value,
        description: newProjectDescription.value,
        status: "Active",
        createdAt: new Date().toISOString(),
        updatedAt: undefined,
      };

      projectsStore.addProject(project);

      newProjectName.value = "";
      newProjectDescription.value = "";
      showModal.value = false;
    }

    function goToProject(id: number) {
      router.push(`/projects/${id}`);
    }

    return {
      showModal,
      newProjectName,
      newProjectDescription,
      addProject,
      filterName,
      filterStatus,
      sortBy,
      filteredAndSortedProjects,
      goToProject,
      sortKey,
      sortAsc,
      columnWidths,
      dayjs,
      getTaskCount,
    };
  },
});
</script>

<style lang="scss">
.project-details {
  max-width: 1000px;
  margin: 40px auto;
  padding: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

.projects-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.projects-table th,
.projects-table td {
  padding: 0.5rem;
  border-bottom: 1px solid #ddd;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;
}

.th-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.sortable {
  cursor: pointer;
  transition: color 0.15s;
}

.sortable:hover {
  color: #2563eb;
}

.sort-icon {
  font-size: 12px;
  opacity: 0.7;
}

.table-hint {
  font-size: 13px;
  color: #666;
  margin: 10px 0;
}

.clickable-row {
  cursor: pointer;
}
.clickable-row:hover {
  background: #f0f0f0;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  padding: 1.5rem;
  border-radius: 8px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.modal-content input,
.modal-content textarea {
  width: 100%;
  padding: 0.5rem;
  border-radius: 4px;
  border: 1px solid #ccc;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.modal-actions button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: none;
  cursor: pointer;
}

.modal-actions button:first-child {
  background-color: #4caf50;
  color: white;
}

.modal-actions button:last-child {
  background-color: #f44336;
  color: white;
}

.filters {
  margin-bottom: 1rem;
}
.filters input,
.filters select {
  margin-right: 0.5rem;
}
</style>
