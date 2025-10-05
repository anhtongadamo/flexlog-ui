<template>
  <div class="map-container">
    <v-stage ref="stage" :config="stageConfig" @wheel="handleWheel">
      <!-- Background layer -->
      <v-layer>
        <v-rect :config="backgroundConfig" />
      </v-layer>

      <!-- Buildings layer -->
      <v-layer>
        <!-- Each building: outer colored border + inner dark fill -->
        <v-group
          v-for="building in buildings"
          :key="`${building.id}-${building.occupancy}-${building.state}`"
          @click="handleBuildingClick(building)"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        >
          <!-- Outer border (colored based on state) -->
          <v-rect :config="getBuildingBorderConfig(building)" />

          <!-- Inner dark rectangle -->
          <v-rect :config="getBuildingInnerConfig(building)" />

          <!-- Building name -->
          <v-text :config="getBuildingNameConfig(building)" />

          <!-- People icon (using text) -->
          <v-text :config="getBuildingIconConfig(building)" />

          <!-- Occupancy number -->
          <v-text :config="getBuildingOccupancyConfig(building)" />
        </v-group>
      </v-layer>

      <!-- POIs layer -->
      <v-layer>
        <v-circle
          v-for="poi in pois"
          :key="poi.id"
          :config="getPOIConfig(poi)"
          @click="handlePOIClick(poi)"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
        />

        <!-- POI labels -->
        <v-text
          v-for="poi in pois"
          :key="`label-${poi.id}`"
          :config="getPOILabelConfig(poi)"
        />
      </v-layer>
    </v-stage>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useMapStore } from "@/stores/mapStore";

const mapStore = useMapStore();
const stage = ref<any>(null);

// Stage configuration
const stageConfig = ref({
  width: window.innerWidth - 200,
  height: window.innerHeight - 120,
  draggable: true,
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
});

// Background configuration
const backgroundConfig = {
  x: 0,
  y: 0,
  width: 2000,
  height: 2000,
  fill: "#ffffff",
};

const BORDER_WIDTH = 10; // Colored border thickness
const INNER_PADDING = 10; // Padding between border and inner rectangle

// Get buildings and POIs from store
const buildings = computed(() => {
  if (!mapStore.mapData?.buildings) return [];
  return Object.values(mapStore.mapData.buildings);
});

const pois = computed(() => {
  if (!mapStore.mapData?.pois) return [];
  return Object.values(mapStore.mapData.pois);
});

watch(
  buildings,
  () => {
    console.log("buildings changed", buildings.value);
  },
  { deep: true }
);

// Building outer border configuration (colored)
function getBuildingBorderConfig(building: any) {
  return {
    x: building.coordinates.x,
    y: building.coordinates.y,
    width: building.coordinates.width,
    height: building.coordinates.length,
    fill: getBuildingBorderColor(building.state),
    shadowBlur: 0,
  };
}

// Building inner dark rectangle configuration
function getBuildingInnerConfig(building: any) {
  return {
    x: building.coordinates.x + BORDER_WIDTH,
    y: building.coordinates.y + BORDER_WIDTH,
    width: building.coordinates.width - BORDER_WIDTH * 2,
    height: building.coordinates.length - BORDER_WIDTH * 2,
    fill: "#4a4a4a",
  };
}

// Building name text
function getBuildingNameConfig(building: any) {
  return {
    x: building.coordinates.x + BORDER_WIDTH + INNER_PADDING,
    y: building.coordinates.y + BORDER_WIDTH + INNER_PADDING,
    text: building.name,
    fontSize: 18,
    fontFamily: "Arial, sans-serif",
    fill: "#ffffff",
    fontStyle: "bold",
  };
}

// People icon (using emoji/unicode)
function getBuildingIconConfig(building: any) {
  const centerX = building.coordinates.x + building.coordinates.width / 2;
  const centerY = building.coordinates.y + building.coordinates.length / 2;

  return {
    x: centerX - 60,
    y: centerY - 10,
    // text: "🏢",
    text: "👥",
    fontSize: 24,
    fontFamily: "Arial, sans-serif",
  };
}

// Occupancy number
function getBuildingOccupancyConfig(building: any) {
  const centerX = building.coordinates.x + building.coordinates.width / 2;
  const centerY = building.coordinates.y + building.coordinates.length / 2;

  return {
    x: centerX - 20,
    y: centerY - 10,
    text: building.occupancy.toString(),
    fontSize: 24,
    fontFamily: "Arial, sans-serif",
    fill: "#ffffff",
    fontStyle: "bold",
  };
}

// Border colors based on state
function getBuildingBorderColor(state: string): string {
  const colors = {
    occupied: "#ff0000", // Red
    empty: "#76ff03", // Lime green (FLEXLOG brand color)
    repair: "#2196f3", // Blue
  };
  return colors[state as keyof typeof colors] || "#9e9e9e";
}

// POI configuration
function getPOIConfig(poi: any) {
  return {
    x: poi.coordinates.x,
    y: poi.coordinates.y,
    radius: 15,
    fill: "#ff9800",
    stroke: "#333",
    strokeWidth: 2,
    shadowBlur: 5,
    shadowColor: "rgba(0,0,0,0.3)",
  };
}

function getPOILabelConfig(poi: any) {
  return {
    x: poi.coordinates.x + 20,
    y: poi.coordinates.y - 7,
    text: poi.name,
    fontSize: 12,
    fontFamily: "Arial, sans-serif",
    fill: "#333",
    fontStyle: "bold",
  };
}

// Event handlers
function handleBuildingClick(building: any) {
  mapStore.selectObject(building);
  mapStore.setDetailViewVisibility(true);
}

function handlePOIClick(poi: any) {
  mapStore.selectObject(poi);
}

function handleMouseEnter(e: any) {
  const container = e.target.getStage().container();
  container.style.cursor = "pointer";
}

function handleMouseLeave(e: any) {
  const container = e.target.getStage().container();
  container.style.cursor = "default";
}

// Zoom with mouse wheel
function handleWheel(e: any) {
  e.evt.preventDefault();

  const stage = e.target.getStage();
  const oldScale = stage.scaleX();
  const pointer = stage.getPointerPosition();

  const mousePointTo = {
    x: (pointer.x - stage.x()) / oldScale,
    y: (pointer.y - stage.y()) / oldScale,
  };

  const direction = e.evt.deltaY > 0 ? -1 : 1;
  const newScale = direction > 0 ? oldScale * 1.1 : oldScale / 1.1;

  // Limit zoom level
  const limitedScale = Math.max(0.5, Math.min(3, newScale));

  stage.scale({ x: limitedScale, y: limitedScale });

  const newPos = {
    x: pointer.x - mousePointTo.x * limitedScale,
    y: pointer.y - mousePointTo.y * limitedScale,
  };

  stage.position(newPos);
}

// Handle window resize
const handleResize = () => {
  stageConfig.value.width = window.innerWidth - 200;
  stageConfig.value.height = window.innerHeight - 120;
};

onMounted(() => {
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f5f5f5;
}
</style>
