import { defineStore } from "pinia";
import errorMessages from "@/utils/errorMessages";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("token") || "",
    user_id: localStorage.getItem("user_id") || "",
    username: localStorage.getItem("username") || "",
  }),

  getters: {
    isLoggedIn(): boolean {
      return this.token !== "";
    }
  },

  actions: {
    async login(username: string, password: string) {
      try {
        const res = await fetch("https://pixeldraw.cituljko.pp.ua/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();

        if (data.failed) {
          return errorMessages[data.code] || "Something went wrong";
        }

        this.token = data.token;
        this.user_id = data.user_id;
        this.username = data.username;

        localStorage.setItem("token", data.token);
        localStorage.setItem("user_id", data.user_id);
        localStorage.setItem("username", data.username);

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    async register(username: string, password: string) {
      try {
        const res = await fetch("https://pixeldraw.cituljko.pp.ua/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();

        if (data.failed) {
          return errorMessages[data.code] || "Something went wrong";
        }

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    logout() {
      this.token = "";
      this.user_id = "";
      this.username = "";

      localStorage.removeItem("token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("username");
    },
  },
});
