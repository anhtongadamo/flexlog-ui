const BASE_URL = "http://localhost:5000/api";

let authToken: string | null = null;

export const tokenUtils = {
  setToken: (token: string) => {
    authToken = token;
    localStorage.setItem('authToken', token);
  },
  
  getToken: (): string | null => {
    if (!authToken) {
      authToken = localStorage.getItem('authToken');
    }
    return authToken;
  },
  
  clearToken: () => {
    authToken = null;
    localStorage.removeItem('authToken');
  }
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
