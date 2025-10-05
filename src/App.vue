<template>
  <div class="app-container">
    <AppHeader />
    <div class="main-content">
      <AppSidebar />
      <main class="content">
        <router-view />
      </main>
    </div>
    <AppFooter />
    <LoginModal v-if="!mapStore.isAuthenticated" />
    <DetailView />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useMapStore } from "@/stores/mapStore";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppSidebar from "@/components/layout/AppSidebar.vue";
import AppFooter from "@/components/layout/AppFooter.vue";
import LoginModal from "@/components/LoginModal.vue";
import DetailView from "@/components/DetailView.vue";

const mapStore = useMapStore();

onMounted(() => {
  mapStore.checkAuth();
  if (mapStore.isAuthenticated) {
    mapStore.fetchMapData();
    mapStore.connectWebSocket();
  }
});

onUnmounted(() => {
  mapStore.disconnectWebSocket();
});
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: #ffffff;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  min-height: 0; /* Important for flexbox children to shrink properly */
}

.content {
  flex: 1;
  overflow: auto;
  background: #f5f5f5;
  min-height: 0; /* Important for flexbox children to shrink properly */
}
</style>
