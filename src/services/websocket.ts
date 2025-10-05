import { ref, readonly } from "vue";

type MessageHandler = (data: any) => void;

export const useWebSocket = () => {
  const ws = ref<WebSocket | null>(null);
  const isConnected = ref<boolean>(false);
  const reconnectAttempts = ref<number>(0);
  const messageHandlers: MessageHandler[] = [];

  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000;

  function connect(url: string = "ws://localhost:5000/ws"): void {
    if (ws.value?.readyState === WebSocket.OPEN) {
      console.log("WebSocket already connected");
      return;
    }

    console.log("Connecting to WebSocket:", url);
    ws.value = new WebSocket(url);

    ws.value.onopen = () => {
      console.log("WebSocket connected");
      isConnected.value = true;
      reconnectAttempts.value = 0;
    };

    ws.value.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // console.log("WebSocket message received:", data);

        messageHandlers.forEach((handler) => handler(data));
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.value.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.value.onclose = () => {
      console.log("WebSocket disconnected");
      isConnected.value = false;
      attemptReconnect(url);
    };
  }

  function attemptReconnect(url: string): void {
    if (reconnectAttempts.value >= maxReconnectAttempts) {
      console.error("Max reconnection attempts reached");
      return;
    }

    reconnectAttempts.value++;
    console.log(`Reconnecting... attempt ${reconnectAttempts.value}`);

    setTimeout(() => {
      connect(url);
    }, reconnectDelay);
  }

  function onMessage(handler: MessageHandler): void {
    messageHandlers.push(handler);
  }

  function disconnect(): void {
    if (ws.value) {
      ws.value.close();
      ws.value = null;
    }
    isConnected.value = false;
    messageHandlers.length = 0;
  }

  function send(data: any): void {
    if (ws.value?.readyState === WebSocket.OPEN) {
      ws.value.send(JSON.stringify(data));
    } else {
      console.error("WebSocket is not connected");
    }
  }

  return {
    isConnected: readonly(isConnected),
    connect,
    disconnect,
    onMessage,
    send,
  };
};

// Create a singleton instance for global use
let websocketInstance: ReturnType<typeof useWebSocket> | null = null;

export function getWebSocketInstance(): ReturnType<typeof useWebSocket> {
  if (!websocketInstance) {
    websocketInstance = useWebSocket();
  }
  return websocketInstance;
}

export default getWebSocketInstance();
