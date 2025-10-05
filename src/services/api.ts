const BASE_URL = "http://localhost:5000/api";

export const mapApi = {
  login: (username: string, password: string) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),

  getMapData: () =>
    fetch(`${BASE_URL}/Map/data`, {
      headers: { "Content-Type": "application/json" },
    }),
};
