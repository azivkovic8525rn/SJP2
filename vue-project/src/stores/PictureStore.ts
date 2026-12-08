import { defineStore } from "pinia";
import Picture from "@/types/picture";
import errorMessages from "@/utils/errorMessages";
import router from "@/router";
import { useAuthStore } from "@/stores/AuthStore";

const getErrorMessage = (code: string) => {
  if (code === "NOT_AUTHENTICATED") {
    const authStore = useAuthStore();
    authStore.logout();
    router.push({ name: "login" });
  }

  return errorMessages[code] || "Something went wrong";
};

export const usePictureStore = defineStore("pictures", {
  state: () => ({
    pictures: [] as Picture[],
    total: 0,
    picture: null as Picture | null,
    newPictureId: "",
  }),

  actions: {
    async getPictures(page: number, author: string) {
      try {
        let url = `https://pixeldraw.cituljko.pp.ua/api/pictures/?limit=10&page=${page}`;
        if (author) {
          url += `&author=${author}`;
        }

        const res = await fetch(url);
        const data = await res.json();

        if (data.failed) {
          return getErrorMessage(data.code);
        }

        this.pictures = data.pictures;
        this.total = data.total;

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    async getPicture(id: string) {
      try {
        const res = await fetch(`https://pixeldraw.cituljko.pp.ua/api/pictures/${id}`);
        const data = await res.json();

        if (data.failed) {
          return getErrorMessage(data.code);
        }

        this.picture = data.picture;

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    async createPicture(name: string, picture_data: string[][]) {
      const authStore = useAuthStore();

      try {
        const res = await fetch("https://pixeldraw.cituljko.pp.ua/api/pictures/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authStore.token}`,
          },
          body: JSON.stringify({ name, picture_data }),
        });
        const data = await res.json();

        if (data.failed) {
          return getErrorMessage(data.code);
        }

        this.newPictureId = data.picture_id;

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    async updatePicture(id: string, changes: { name?: string, picture_data?: string[][] }) {
      const authStore = useAuthStore();

      try {
        const res = await fetch(`https://pixeldraw.cituljko.pp.ua/api/pictures/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authStore.token}`,
          },
          body: JSON.stringify(changes),
        });
        const data = await res.json();

        if (data.failed) {
          return getErrorMessage(data.code);
        }

        const picture = this.pictures.find( item => item.picture_id === id );
        if (picture && changes.name) {
          picture.name = changes.name;
        }

        return "";
      } catch {
        return "Server is not responding";
      }
    },

    async deletePicture(id: string) {
      const authStore = useAuthStore();

      try {
        const res = await fetch(`https://pixeldraw.cituljko.pp.ua/api/pictures/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${authStore.token}`,
          },
        });
        const data = await res.json();

        if (data.failed) {
          return getErrorMessage(data.code);
        }

        return "";
      } catch {
        return "Server is not responding";
      }
    },
  },
});
