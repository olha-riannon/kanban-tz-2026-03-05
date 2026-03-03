export interface Task {
  id: number;
  name: string;
  assignee?: string;
  status: "To do" | "In progress" | "Done";
  dueDate: string;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  tasks: Task[];
}
