<template>
  <aside class="app-sidebar">
    <nav class="sidebar-nav">
      <ul class="nav-list">
        <li class="nav-item">
          <router-link
            to="/map"
            class="nav-link"
            :class="{ active: $route.name === 'map' }"
          >
            Map
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/statistics"
            class="nav-link"
            :class="{ active: $route.name === 'statistics' }"
          >
            Statistics
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/info"
            class="nav-link"
            :class="{ active: $route.name === 'info' }"
          >
            Info
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/user"
            class="nav-link"
            :class="{ active: $route.name === 'user' }"
          >
            User
          </router-link>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup lang="ts">
// No additional logic needed for sidebar
</script>

<style scoped>
.app-sidebar {
  width: 200px;
  background-color: #9e9e9e;
  height: 100%;
}

.sidebar-nav {
  padding: 1rem 0;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  margin: 0;
}

.nav-link {
  display: block;
  padding: 1rem 1.5rem;
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: background-color 0.2s ease;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  background-color: #76ff03;
  color: #333;
  font-weight: bold;
}
</style>
