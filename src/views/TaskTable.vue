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

    <!-- Table -->
    <table class="tasks-table">
      <thead>
        <tr>
          <th @click="sortBy('id')">
            ID <span v-if="sortKey === 'id'">{{ sortAsc ? "↑" : "↓" }}</span>
          </th>
          <th @click="sortBy('name')">
            Назва
            <span v-if="sortKey === 'name'">{{ sortAsc ? "↑" : "↓" }}</span>
          </th>
          <th @click="sortBy('assignee')">
            Виконавець
            <span v-if="sortKey === 'assignee'">{{ sortAsc ? "↑" : "↓" }}</span>
          </th>
          <th @click="sortBy('status')">
            Статус
            <span v-if="sortKey === 'status'">{{ sortAsc ? "↑" : "↓" }}</span>
          </th>
          <th @click="sortBy('dueDate')">
            Термін
            <span v-if="sortKey === 'dueDate'">{{ sortAsc ? "↑" : "↓" }}</span>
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

interface Task {
  id: number;
  name: string;
  assignee?: string;
  status: "To do" | "In progress" | "Done";
  dueDate: string;
}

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
  text-align: left;
}

.tasks-table th {
  cursor: pointer;
  background: #f0f0f0;
}
</style>
