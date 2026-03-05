<template>
  <div class="task-table">
    <!-- Filters -->
    <div class="filters">
      <input v-model="filterName" placeholder="Пошук за назвою" />

      <select v-model="filterStatus">
        <option value="">Всі статуси</option>
        <option value="To do">To do</option>
        <option value="In progress">In progress</option>
        <option value="Done">Done</option>
      </select>
    </div>

    <p class="table-hint">Натисніть на заголовок колонки, щоб відсортувати</p>

    <!-- Table -->
    <table class="tasks-table">
      <thead>
        <tr>
          <th>
            <div class="th-content sortable" @click="sortBy('id')">
              ID
              <span class="sort-icon">
                {{ sortKey === "id" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th>
            <div class="th-content sortable" @click="sortBy('name')">
              Назва
              <span class="sort-icon">
                {{ sortKey === "name" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th>
            <div class="th-content sortable" @click="sortBy('assignee')">
              Виконавець
              <span class="sort-icon">
                {{ sortKey === "assignee" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th>
            <div class="th-content sortable" @click="sortBy('status')">
              Статус
              <span class="sort-icon">
                {{ sortKey === "status" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>

          <th>
            <div class="th-content sortable" @click="sortBy('dueDate')">
              Термін виконання
              <span class="sort-icon">
                {{ sortKey === "dueDate" ? (sortAsc ? "↑" : "↓") : "↕" }}
              </span>
            </div>
          </th>
        </tr>
      </thead>

      <draggable
        tag="tbody"
        v-model="localTasks"
        item-key="id"
        @end="onDragEnd"
      >
        <template #item="{ element }">
          <tr>
            <td>{{ element.id }}</td>
            <td>{{ element.name }}</td>
            <td>{{ element.assignee || "–" }}</td>
            <td>{{ element.status }}</td>
            <td>{{ formatDate(element.dueDate) }}</td>
          </tr>
        </template>
      </draggable>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import draggable from "vuedraggable";
import dayjs from "dayjs";
import type { Task } from "@/types/types";

const props = defineProps<{
  tasks: Task[];
}>();

const emit = defineEmits<{
  (e: "update-tasks", tasks: Task[]): void;
}>();

// --- Filters ---
const filterName = ref("");
const filterStatus = ref("");

// --- Sorting ---
const sortKey = ref<keyof Task | null>(null);
const sortAsc = ref(true);

function sortBy(key: keyof Task) {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value;
  } else {
    sortKey.value = key;
    sortAsc.value = true;
  }
}

// --- Local copy for drag-and-drop and filters ---
const localTasks = computed<Task[]>({
  get() {
    let t = [...props.tasks];

    // Filters
    if (filterName.value) {
      t = t.filter((task) =>
        task.name.toLowerCase().includes(filterName.value.toLowerCase()),
      );
    }

    if (filterStatus.value) {
      t = t.filter((task) => task.status === filterStatus.value);
    }

    // Sorting
    if (sortKey.value) {
      t.sort((a, b) => {
        let aV: any = a[sortKey.value!];
        let bV: any = b[sortKey.value!];

        if (sortKey.value === "dueDate") {
          aV = new Date(aV || "");
          bV = new Date(bV || "");
        }

        if (aV < bV) return sortAsc.value ? -1 : 1;
        if (aV > bV) return sortAsc.value ? 1 : -1;
        return 0;
      });
    }

    return t;
  },
  set(val: Task[]) {
    emit("update-tasks", val);
  },
});

// --- Drag-and-drop ---
const onDragEnd = () => {
  emit("update-tasks", localTasks.value);
};

// --- Date formatting ---
const formatDate = (date: string) => dayjs(date).format("DD.MM.YYYY");
</script>

<style scoped>
.task-table {
  margin-top: 20px;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.tasks-table {
  width: 100%;
  border-collapse: collapse;
}

.tasks-table th,
.tasks-table td {
  border: 1px solid #ccc;
  padding: 6px 10px;
  text-align: center;
}

/* header style */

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
  margin-bottom: 8px;
}
</style>
