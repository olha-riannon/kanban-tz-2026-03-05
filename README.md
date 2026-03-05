# Project Task Management Application

This project is a task management application built with Vue.js 3 and Pinia. It allows users to view tasks within projects, switch between table and Kanban views, and add new tasks.

## Features

- View tasks associated with a project.
- Switch between table and Kanban views.
- Add new tasks with name, assignee, status, and due date.
- Drag-and-drop reordering of tasks in table view.
- Tasks are stored and managed via a backend API.

## Technologies Used

- Vue.js 3
- TypeScript
- Pinia for state management
- Vue Router
- Day.js for date formatting
- vuedraggable for drag-and-drop functionality
- Mock API backend

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the application in your browser at `http://localhost:5173` (or the port shown in the terminal).

## Project Structure

- `src/view` - Vue components including `TaskTable`, `TaskKanban`, and `NewTaskModal`.
- `src/stores` - Pinia stores for projects and tasks.
- `src/api` - API configuration.
- `src/types` - TypeScript types for tasks and projects.

## Usage

- Navigate to a project to see its tasks.
- Use the view switch to toggle between table and Kanban views.
- Click "Add Task" to create a new task.
- Drag and drop tasks in table view to reorder them.

## Backend

- The project uses a mock API for development.
- Tasks are fetched, added, and reordered via API calls.
