<template>
  <div class="login-overlay">
    <div class="login-modal">
      <h2 class="modal-title">Login</h2>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Username:</label>
          <input
            id="username"
            v-model="username"
            type="text"
            required
            :disabled="mapStore.isLoading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="password">Password:</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            :disabled="mapStore.isLoading"
            class="form-input"
          />
        </div>

        <button
          type="submit"
          :disabled="mapStore.isLoading"
          class="login-button"
        >
          {{ mapStore.isLoading ? "Logging in..." : "Login" }}
        </button>

        <div v-if="mapStore.error" class="error-message">
          {{ mapStore.error }}
        </div>

        <div class="login-hint">Use: admin / password</div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useMapStore } from "@/stores/mapStore";

const mapStore = useMapStore();
const username = ref("");
const password = ref("");

const handleLogin = async () => {
  const success = await mapStore.login(username.value, password.value);
  if (success) {
    // Clear form
    username.value = "";
    password.value = "";
  }
};
</script>

<style scoped>
.login-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.login-modal {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  min-width: 300px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.modal-title {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
  font-size: 1.5rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: #333;
}

.form-input {
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
}

.form-input:focus {
  outline: none;
  border-color: #76ff03;
  box-shadow: 0 0 0 2px rgba(118, 255, 3, 0.2);
}

.form-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.login-button {
  padding: 0.75rem;
  background-color: #76ff03;
  color: #333;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.login-button:hover:not(:disabled) {
  background-color: #66e600;
}

.login-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.error-message {
  color: #d32f2f;
  font-size: 0.9rem;
  text-align: center;
  padding: 0.5rem;
  background-color: #ffebee;
  border-radius: 4px;
}

.login-hint {
  text-align: center;
  font-size: 0.9rem;
  color: #666;
  font-style: italic;
}
</style>
