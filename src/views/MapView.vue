<template>
  <div class="map-view">
    <div v-if="mapStore.isLoading" class="loading">Loading map data...</div>
    <div v-else-if="mapStore.error" class="error">
      {{ mapStore.error }}
    </div>
    <MapCanvas v-else-if="mapStore.mapData" />
    <div v-else class="placeholder">No map data available</div>
    <!-- <div class="map-placeholder">
      <h2>Interactive Map</h2>
      <p>Interactive Map will be rendered here</p>

      <div class="test-buttons">
        <button @click="openDetailView" class="test-button">
          Open Detail View
        </button>
      </div>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { useMapStore } from "@/stores/mapStore";
import { onMounted } from "vue";
import MapCanvas from "@/components/MapCanvas.vue"; 

const mapStore = useMapStore();
onMounted(() => {
  if (!mapStore.mapData && mapStore.isAuthenticated) {
    mapStore.fetchMapData();
  }
});

const openDetailView = () => {
  // Create a mock building object for testing
  const mockBuilding = {
    id: "test-building-1",
    name: "Test Building",
    coordinates: { x: 100, y: 100, width: 50, length: 30 },
    occupancy: 25,
    state: "occupied" as const,
    address: "123 Test Street, Test City",
    imageUrl: null,
  };
  mapStore.selectObject(mockBuilding);

  mapStore.setDetailViewVisibility(true);
};
</script>

<style scoped>
.map-view {
  height: 100%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-placeholder {
  text-align: center;
  padding: 2rem;
}

.map-placeholder h2 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 2rem;
}

.map-placeholder p {
  color: #666;
  font-size: 1.1rem;
  margin-bottom: 2rem;
}

.test-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.test-button {
  background-color: #76ff03;
  color: #333;
  border: none;
  padding: 1rem 2rem;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-size: 1rem;
}

.test-button:hover {
  background-color: #66e600;
}

.test-button:active {
  transform: translateY(1px);
}
</style>
