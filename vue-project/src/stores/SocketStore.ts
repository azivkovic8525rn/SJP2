import { defineStore } from "pinia";
import { io } from "socket.io-client";
import { useAuthStore } from "@/stores/AuthStore";

export const useSocketStore = defineStore("socket", {
  state: () => ({
    socket: io({ autoConnect: false }),
    isConnected: false,
  }),

  actions: {
    bindEvents() {
      this.socket.on("connect", () => {
        this.isConnected = true;
      });

      this.socket.on("disconnect", () => {
        this.isConnected = false;
      });
    },

    connect() {
      const authStore = useAuthStore();
      this.socket.auth = { token: authStore.token };
      this.socket.connect();
    },

    disconnect() {
      this.socket.disconnect();
    }
  },
});
