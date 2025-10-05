<template>
  <div class="detail-view-overlay" v-if="isVisible" @click="closeDetailView">
    <div class="detail-view" @click.stop>
      <div class="detail-view-header">
        <h2 class="detail-view-title">Detail View</h2>
        <button @click="closeDetailView" class="close-button">×</button>
      </div>

      <div class="detail-view-content">
        <div v-if="isBuilding && building" class="building-details">
          <div class="detail-section">
            <h3>{{ building?.name }}</h3>
            <p>Address: {{ building.address }}</p>
          </div>

          <div class="detail-section">
            <h3>Occupancy</h3>
            <span>{{ building.occupancy }} people</span>
          </div>

          <div class="detail-section">
            <h3>States</h3>
            <span class="state-badge" :class="getStateClass(building.state)">
              {{ building.state }}
            </span>
          </div>

          <div class="detail-section">
            <h3>Actions</h3>
            <button class="action-button">Edit</button>
            <button class="action-button">Save</button>
          </div>
        </div>
        <div v-else-if="isPOI && poi" class="poi-detail">
          <div class="detail-section">
            <h3>{{ poi?.name }}</h3>
            <p>Description: {{ poi.description }}</p>
            <p>Type: {{ poi.type }}</p>
          </div>
          <div class="detail-section">
            <h3>Actions</h3>
            <button class="action-button">Edit</button>
            <button class="action-button">Delete</button>
            <button class="action-button">Save</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useMapStore } from "@/stores/mapStore";
import type { Building, POI } from "@/stores/mapStore";

const mapStore = useMapStore();

const isVisible = computed(() => mapStore.showDetailView);

const closeDetailView = () => {
  mapStore.setDetailViewVisibility(false);
};

const building = computed(() => {
  const obj = mapStore.selectedObject;
  return obj && "address" in obj ? (obj as Building) : null;
});

const poi = computed(() => {
  const obj = mapStore.selectedObject;
  return obj && "type" in obj ? (obj as POI) : null;
});

const isBuilding = computed(() => building.value !== null);
const isPOI = computed(() => poi.value !== null);

const getStateClass = (state: string) => {
  switch (state) {
    case "occupied":
      return "state-occupied";
    case "empty":
      return "state-empty";
    case "repair":
      return "state-repair";
    default:
      return "";
  }
};
</script>

<style scoped>
.detail-view-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  animation: fadeIn 0.3s ease-out;
}

.detail-view {
  position: fixed;
  top: 0;
  right: 0;
  width: 500px;
  height: 100vh;
  background-color: #ffffff;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  animation: slideInRight 0.3s ease-out;
}

.detail-view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 2px solid #e0e0e0;
  background-color: #f5f5f5;
}

.detail-view-title {
  margin: 0;
  color: #333;
  font-size: 1.5rem;
  font-weight: bold;
}

.close-button {
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: #666;
  padding: 0.25rem;
  line-height: 1;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-button:hover {
  color: #333;
  background-color: #e0e0e0;
}

.detail-view-content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 2rem;
}

.detail-section h3 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.2rem;
  font-weight: bold;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 0.5rem;
}

.detail-section p {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.detail-section ul {
  color: #666;
  line-height: 1.6;
  padding-left: 1.5rem;
}

.detail-section li {
  margin-bottom: 0.5rem;
}

.action-button {
  background-color: #76ff03;
  color: #333;
  border: none;
  padding: 0.75rem 1.5rem;
  margin-right: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.state-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: bold;
  text-transform: capitalize;
}

.state-occupied {
  background-color: #ffcdd2;
  color: #c62828;
}

.state-empty {
  background-color: #c8e6c9;
  color: #2e7d32;
}

.state-repair {
  background-color: #bbdefb;
  color: #1565c0;
}
.action-button:hover {
  background-color: #66e600;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>
