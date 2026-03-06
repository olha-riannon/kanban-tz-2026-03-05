import { createRouter, createWebHashHistory } from "vue-router";
import Projects from "@/views/Projects.vue";
import ProjectDetail from "@/views/ProjectDetails.vue";

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "Projects",
      component: Projects,
    },
    {
      path: "/projects/:id",
      name: "ProjectDetails",
      component: ProjectDetail,
      props: true,
    },
  ],
});

export default router;
