<template>
  <header class="app-header">
    <div class="header-content">
      <h1 class="app-title">FLEXLOG Location Map</h1>
      <div class="logo">LOGO</div>
    </div>
  </header>
</template>

<script setup lang="ts">
// No additional logic needed for header
</script>

<style scoped>
.app-header {
  background-color: #e0e0e0;
  border-bottom: 2px solid #ccc;
  padding: 1rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.logo {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
  padding: 0.5rem 1rem;
  background-color: #f5f5f5;
  border: 1px solid #ccc;
  border-radius: 4px;
}
</style>
