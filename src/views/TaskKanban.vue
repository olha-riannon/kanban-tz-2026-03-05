<template>
  <div class="kanban">
    <div
      class="kanban-column kanban-container"
      v-for="status in statuses"
      :key="status"
      :data-status="status"
    >
      <h3>{{ status }}</h3>
      <draggable
        v-model="localTasksByStatus[status]"
        group="tasks"
        item-key="id"
        class="kanban-list"
        @end="onDragEnd"
      >
        <template #item="{ element: task }">
          <div>
            <div class="kanban-card">
              <p>
                <strong>{{ task.name }}</strong>
              </p>
              <p v-if="task.assignee">Виконавець: {{ task.assignee }}</p>
              <p>Термін виконання: {{ formatDate(task.dueDate) }}</p>
            </div>
          </div>
        </template>

        <template #footer>
          <div
            v-if="!localTasksByStatus[status].length"
            class="empty-drop-zone"
          >
            Перетягни завдання сюди
          </div>
        </template>
      </draggable>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, watch } from "vue";
import draggable from "vuedraggable";
import dayjs from "dayjs";
import type { Task } from "@/types/types";

type Status = "To do" | "In progress" | "Done";

// --- Props ---
const props = defineProps<{
  tasks: Task[];
}>();

const emit = defineEmits<{
  (e: "update-tasks", tasks: Task[]): void;
}>();

// --- State ---
const statuses: Status[] = ["To do", "In progress", "Done"];

const localTasksByStatus = reactive<Record<Status, Task[]>>({
  "To do": [],
  "In progress": [],
  Done: [],
});

// --- Initialization ---
const initializeTasks = () => {
  statuses.forEach((status) => {
    localTasksByStatus[status] = props.tasks
      .filter((t) => t.status === status)
      .slice();
  });
};

initializeTasks();

// --- Synchronization when changing props ---
watch(
  () => props.tasks,
  () => {
    initializeTasks();
  },
  { deep: true },
);

// --- Date format ---
const formatDate = (date: string) => dayjs(date).format("DD.MM.YYYY");

// --- Drag and drop ---
const onDragEnd = () => {
  const updatedTasks: Task[] = [];
  statuses.forEach((status) => {
    localTasksByStatus[status].forEach((task, index) => {
      task.status = status; // updating status
      updatedTasks.push(task);
    });
  });
  emit("update-tasks", updatedTasks);
};
</script>

<style scoped>
.kanban {
  display: flex;
  gap: 20px;
}

.kanban-container {
  margin-top: 20px;
}

.kanban-column {
  flex: 1;
  background: #f7f7f7;
  padding: 10px;
  border-radius: 8px;
}

.kanban-card {
  background: white;
  padding: 10px;
  border-radius: 6px;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: grab;
}

.empty-drop-zone {
  min-height: 60px;
  border: 2px dashed #ccc;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}
</style>
