import { createRouter, createWebHistory } from "vue-router";
import MapView from "@/views/MapView.vue";
import StatisticsView from "@/views/StatisticsView.vue";
import InfoView from "@/views/InfoView.vue";
import UserView from "@/views/UserView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: "/map",
    },
    {
      path: "/map",
      name: "map",
      component: MapView,
    },
    {
      path: "/statistics",
      name: "statistics",
      component: StatisticsView,
    },
    {
      path: "/info",
      name: "info",
      component: InfoView,
    },
    {
      path: "/user",
      name: "user",
      component: UserView,
    },
  ],
});

export default router;
