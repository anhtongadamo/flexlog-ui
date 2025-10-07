# Frontend Layout Requirements - FLEXLOG Interactive Location Map

## Project Context

Building the frontend for a real-time interactive location map application (FLEXLOG test exercise). The backend is already completed in C# .NET 8 with the following endpoints:

- `GET http://localhost:5000/api/map/data` - Returns buildings and POIs
- `POST http://localhost:5000/api/auth/login` - Authentication (username: admin, password: password)
- `ws://localhost:5000/ws` - WebSocket for real-time updates (we'll implement this later)

## Tech Stack

- Vue 3 (Composition API with `<script setup>`)
- TypeScript (strict mode)
- Vite
- Pinia for state management
- Vue Router for navigation
- NO external UI libraries - build from scratch with CSS

## Required Layout Structure

Create a full-screen application layout with these components:

### Visual Layout

```
┌─────────────────────────────────────────────────────────┐
│ Header                                          [Logo]  │
├──────┬──────────────────────────────────────────────────┤
│      │                                                  │
│ Menu │  Main Content Area                              │
│      │  (Router View)                                  │
│      │                                                  │
│      │                                                  │
├──────┴──────────────────────────────────────────────────┤
│ Footer: FLEXLOG Location Map | v1.0.0 | © 2025         │
└─────────────────────────────────────────────────────────┘
```

## File Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── AppHeader.vue
│   │   ├── AppSidebar.vue
│   │   └── AppFooter.vue
│   ├── LoginModal.vue
│   └── DetailsPanel.vue
├── views/
│   ├── MapView.vue
│   ├── StatisticsView.vue
│   ├── InfoView.vue
│   └── UserView.vue
├── stores/
│   └── mapStore.ts
├── services/
│   └── api.ts
├── router/
│   └── index.ts
├── App.vue
└── main.ts
```

## Components to Create

### 1. Layout Components

#### `AppHeader.vue`

- Top header bar with light gray background (#e0e0e0)
- Left side: Application title "FLEXLOG Location Map"
- Right side: Logo placeholder (can be text "LOGO" or image)
- Height: auto (padding-based)
- Border bottom: 2px solid #ccc

#### `AppSidebar.vue`

- Left sidebar navigation menu
- Width: 200px
- Background: #9e9e9e (medium gray)
- Vertical menu with these items:
  - Map
  - Statistics
  - Info
  - User
- Active route highlighted with #76ff03 (lime green)
- Links use Vue Router `<router-link>`
- Text color: white
- Hover effects on menu items

#### `AppFooter.vue`

- Bottom footer bar
- Background: #e0e0e0 (light gray)
- Centered text: "FLEXLOG Location Map | Version 1.0.0 | © 2025 FLEXLOG"
- Border top: 2px solid #ccc
- Padding: 1rem

### 2. Page Views (All Placeholder for Now)

#### `MapView.vue`

- Main content area
- Centered text: "Interactive Map will be rendered here"
- Background: #f5f5f5
- This is where the canvas/map will go later

#### `StatisticsView.vue`

- Centered text: "Statistics Page"
- Dummy page (functional navigation only)

#### `InfoView.vue`

- Centered text: "Info Page"
- Dummy page (functional navigation only)

#### `UserView.vue`

- Centered text: "User Page"
- Dummy page (functional navigation only)

### 3. Feature Components

#### `LoginModal.vue`

- Full-screen overlay (position: fixed, z-index: 1000)
- Background: rgba(0, 0, 0, 0.7)
- Centered white modal box (min-width: 300px)
- Form fields:
  - Username input
  - Password input (type="password")
  - Submit button "Login"
- Error message display area (red text)
- Hint text below form: "Use: admin / password"
- On submit: Call `mapStore.login()` with form data
- Show loading state during API call
- On success: Hide modal, store token in localStorage
- On failure: Display error message

#### `DetailsPanel.vue`

- Right sidebar panel
- Width: 300px
- Background: #e0e0e0
- Border left: 2px solid #ccc
- Only visible when `mapStore.selectedObject !== null`
- Close button (×) in top-right corner
- Display object details:
  - **Title:** Object name (h3)
  - **For Buildings:**
    - Address
    - Occupancy: `{number} people`
    - State with color indicator:
      - "occupied" → red badge
      - "empty" → green badge
      - "repair" → blue badge
  - **For POIs:**
    - Type
    - Description
- Scrollable content area
- Close button calls `mapStore.clearSelection()`

## TypeScript Interfaces

### `stores/mapStore.ts`

```typescript
import { defineStore } from "pinia";
import { ref } from "vue";
import { mapApi, tokenUtils } from "@/services/api";

interface Coordinates {
  x: number;
  y: number;
  width?: number;
  length?: number;
}

interface Building {
  id: string;
  name: string;
  coordinates: Coordinates;
  occupancy: number;
  state: "empty" | "occupied" | "repair";
  address: string;
  imageUrl?: string | null;
}

interface POI {
  id: string;
  name: string;
  coordinates: Coordinates;
  type: string;
  description?: string;
}

interface MapData {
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

  // Actions
  async function login(username: string, password: string): Promise<boolean> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await mapApi.login(username, password);

      if (result.success) {
        isAuthenticated.value = true;
        return true;
      } else {
        error.value = result.error || "Invalid credentials";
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

  function selectObject(obj: Building | POI): void {
    selectedObject.value = obj;
  }

  function clearSelection(): void {
    selectedObject.value = null;
  }

  function checkAuth(): void {
    const token = tokenUtils.getToken();
    if (token) {
      isAuthenticated.value = true;
    }
  }

  function logout(): void {
    tokenUtils.clearToken();
    isAuthenticated.value = false;
    mapData.value = null;
    selectedObject.value = null;
  }

  return {
    // State
    mapData,
    selectedObject,
    isAuthenticated,
    isLoading,
    error,
    // Actions
    login,
    fetchMapData,
    selectObject,
    clearSelection,
    checkAuth,
    logout,
  };
});
```

### `services/api.ts`

```typescript
const BASE_URL = "http://localhost:5000/api";

// Token storage utilities
let authToken: string | null = null;

export const tokenUtils = {
  setToken: (token: string) => {
    authToken = token;
    localStorage.setItem("authToken", token);
  },

  getToken: (): string | null => {
    if (!authToken) {
      authToken = localStorage.getItem("authToken");
    }
    return authToken;
  },

  clearToken: () => {
    authToken = null;
    localStorage.removeItem("authToken");
  },
};

export const mapApi = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.token) {
        tokenUtils.setToken(data.token);
      }
      return { success: true, data };
    }

    return { success: false, error: await response.text() };
  },

  getMapData: () => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const token = tokenUtils.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return fetch(`${BASE_URL}/Map/data`, {
      headers,
    });
  },
};
```

## Router Configuration

### `router/index.ts`

```typescript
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
```

## App.vue Structure

```vue
<template>
  <div class="app-container">
    <AppHeader />
    <div class="main-content">
      <AppSidebar />
      <main class="content">
        <router-view />
      </main>
      <DetailsPanel v-if="mapStore.selectedObject" />
    </div>
    <AppFooter />
    <LoginModal v-if="!mapStore.isAuthenticated" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useMapStore } from "@/stores/mapStore";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppSidebar from "@/components/layout/AppSidebar.vue";
import AppFooter from "@/components/layout/AppFooter.vue";
import DetailsPanel from "@/components/DetailsPanel.vue";
import LoginModal from "@/components/LoginModal.vue";

const mapStore = useMapStore();

onMounted(() => {
  mapStore.checkAuth();
  if (mapStore.isAuthenticated) {
    mapStore.fetchMapData();
  }
});
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app-container {
  display: flex;
  height: 700px;
  width: 1200px;
  overflow: hidden;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.content {
  flex: 1;
  overflow: auto;
  background: #f5f5f5;
}
</style>
```

## Styling Requirements

### Color Palette

- Header background: `#e0e0e0`
- Sidebar background: `#9e9e9e`
- Footer background: `#e0e0e0`
- Main content background: `#f5f5f5`
- Active menu item: `#76ff03` (FLEXLOG brand color)
- Border color: `#ccc`
- Text on gray backgrounds: `white`
- Text on light backgrounds: `#333`

### Layout Dimensions

- Sidebar width: `200px`
- Details panel width: `300px`
- Headers/Footer: `auto` height with padding
- App container: `100vh` (full viewport height)
- No scrolling on main container (content areas scroll individually)

### Typography

- Font family: system fonts (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
- Base font size: `16px`
- Headings: Bold weight
- Clean, readable spacing

## Implementation Guidelines

1. **Use Composition API with `<script setup lang="ts">`** throughout
2. **TypeScript strict mode** - all types properly defined
3. **No external UI libraries** - pure CSS for styling
4. **Component-based architecture** - single responsibility principle
5. **Proper prop typing** for all components
6. **Emit events** with proper TypeScript typing where needed
7. **CSS Scoped** - use scoped styles to avoid conflicts
8. **Responsive NOT required** - Desktop FullHD (1920x1080) only
9. **No Lorem Ipsum** - use actual descriptive text
10. **Clean code** - comments where logic is complex

## Success Criteria

When completed, the application should:

- ✅ Display full layout structure filling entire viewport
- ✅ Navigate between all pages using sidebar menu
- ✅ Highlight active route in sidebar
- ✅ Show login modal on first load (if not authenticated)
- ✅ Login with admin/password and store token
- ✅ Hide login modal after successful authentication
- ✅ Fetch map data after authentication (call API)
- ✅ Show details panel when object selected (we'll add selection later)
- ✅ Close details panel with X button
- ✅ No console errors
- ✅ TypeScript compilation with no errors
- ✅ Clean, organized code structure

## What NOT to Implement Yet

- ❌ Map canvas rendering (placeholder only)
- ❌ WebSocket connection
- ❌ Real-time updates
- ❌ Building/POI click interactions on map
- ❌ Pan/zoom functionality
- ❌ Responsive design

## Notes

- Focus on clean component architecture and layout structure
- The actual map rendering will be added in the next phase
- Keep styling simple but functional
- Prioritize TypeScript type safety
- Make sure all components are properly typed
- Test the login flow and navigation thoroughly
