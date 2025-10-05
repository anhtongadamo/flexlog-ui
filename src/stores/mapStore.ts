import { defineStore } from "pinia";
import { ref } from "vue";
import { mapApi } from "@/services/api";
import websocketService from "@/services/websocket";

export interface Coordinates {
  x: number;
  y: number;
  width?: number;
  length?: number;
}

export interface Building {
  id: string;
  name: string;
  coordinates: Coordinates;
  occupancy: number;
  state: "empty" | "occupied" | "repair";
  address: string;
  imageUrl?: string | null;
}

export interface POI {
  id: string;
  name: string;
  coordinates: Coordinates;
  type: string;
  description?: string;
}

export interface MapData {
  buildings: Record<string, Building>;
  pois: Record<string, POI>;
}

export const useMapStore = defineStore("map", () => {
  // State
  const mapData = ref<MapData | null>(null);
  const selectedObject = ref<Building | POI | null>(null);
  const isAuthenticated = ref<boolean>(false);
  const isLoading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const showDetailView = ref<boolean>(false);

  // Actions
  async function login(username: string, password: string): Promise<boolean> {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await mapApi.login(username, password);
      const data = await response.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        isAuthenticated.value = true;
        return true;
      } else {
        error.value = data.message || "Invalid credentials";
        return false;
      }
    } catch (err) {
      error.value = "Login failed. Please try again.";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchMapData(): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await mapApi.getMapData();
      const data = await response.json();
      mapData.value = data;
    } catch (err) {
      error.value = "Failed to fetch map data";
      console.error("Error fetching map data:", err);
    } finally {
      isLoading.value = false;
    }
  }
  function connectWebSocket(): void {
    websocketService.connect("ws://localhost:5000/ws");
    websocketService.onMessage((data) => {
      console.log("WebSocket message received ok:", data);
      if (data.type === "buildingUpdate" && data.buildings) {
        console.log("Run here:", data.buildings);
        mapData.value!.buildings = data.buildings;
      }
    });
  }

  function disconnectWebSocket(): void {
    websocketService.disconnect();
  }
  function selectObject(obj: Building | POI): void {
    selectedObject.value = obj;
  }

  function clearSelection(): void {
    selectedObject.value = null;
  }

  function checkAuth(): void {
    const token = localStorage.getItem("token");
    if (token) {
      isAuthenticated.value = true;
    }
  }

  function logout(): void {
    localStorage.removeItem("token");
    isAuthenticated.value = false;
    mapData.value = null;
    selectedObject.value = null;
    showDetailView.value = false;
    disconnectWebSocket();
  }

  function setDetailViewVisibility(visible: boolean): void {
    showDetailView.value = visible;
  }

  return {
    // State
    mapData,
    selectedObject,
    isAuthenticated,
    isLoading,
    error,
    showDetailView,
    isWebSocketConnected: websocketService.isConnected,
    connectWebSocket,
    disconnectWebSocket,
    // Actions
    login,
    fetchMapData,
    selectObject,
    clearSelection,
    checkAuth,
    logout,
    setDetailViewVisibility,
  };
});
