<template>
  <div class="modal-overlay">
    <div class="modal-content">
      <h3>Нове завдання</h3>
      <input v-model="name" placeholder="Назва завдання" />
      <select v-model="assignee">
        <option value="">Виконавець не вказаний</option>
        <option v-for="user in users" :key="user" :value="user">
          {{ user }}
        </option>
      </select>
      <select v-model="status">
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
      <input type="date" v-model="dueDate" />
      <div class="modal-actions">
        <button @click="save">Зберегти</button>
        <button @click="$emit('close')">Відмінити</button>
      </div>
      <p v-if="error" class="error">{{ error }}</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import dayjs from "dayjs";

type Status = "To do" | "In progress" | "Done";

const props = defineProps<{
  users: string[];
}>();

const emits = defineEmits<{
  (
    e: "save",
    task: { name: string; assignee?: string; status: Status; dueDate: string },
  ): void;
  (e: "close"): void;
}>();

const statuses: Status[] = ["To do", "In progress", "Done"];

const name = ref("");
const assignee = ref<string | undefined>();
const status = ref<Status>("To do");
const dueDate = ref<string | undefined>();
const error = ref("");

const save = () => {
  error.value = "";

  // Validation
  if (!name.value || name.value.length < 3 || name.value.length > 120) {
    error.value = "Назва завдання має бути 3-120 символів.";
    return;
  }

  if (!status.value) {
    error.value = "Обовʼязково вкажіть статус.";
    return;
  }

  if (!dueDate.value) {
    error.value = "Обовʼязково вкажіть термін виконання.";
    return;
  }

  const selectedDate = dayjs(dueDate.value);
  const today = dayjs().startOf("day");
  if (selectedDate.isBefore(today)) {
    error.value = "Термін виконання не може бути в минулому.";
    return;
  }

  emits("save", {
    name: name.value,
    assignee: assignee.value,
    status: status.value,
    dueDate: dueDate.value,
  });

  name.value = "";
  assignee.value = undefined;
  status.value = "To do";
  dueDate.value = undefined;
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  width: 400px;
  max-width: 90%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.modal-content input,
.modal-content select {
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

.modal-actions button:first-child {
  background-color: #4caf50;
  color: white;
}

.modal-actions button:last-child {
  background-color: #f44336;
  color: white;
}

.error {
  color: red;
  font-size: 0.875rem;
}
</style>
