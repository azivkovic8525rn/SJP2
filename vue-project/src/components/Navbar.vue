<template>
  <nav>
    <span>
      <RouterLink :to="{ name: 'home' }">Home</RouterLink>
      <RouterLink :to="{ name: 'gallery' }">Gallery</RouterLink>
      <RouterLink :to="{ name: 'draw' }">New</RouterLink>
    </span>
    <span v-if="authStore.isLoggedIn">
      <span class="username">{{ authStore.username }}</span>
      <RouterLink :to="{ name: 'gallery', query: { author: authStore.user_id } }">My Gallery</RouterLink>
      <RouterLink :to="{ name: 'home' }" @click="authStore.logout()">Logout</RouterLink>
    </span>
    <span v-else>
      <RouterLink :to="{ name: 'login' }">Login</RouterLink>
      <RouterLink :to="{ name: 'register' }">Register</RouterLink>
    </span>
  </nav>
</template>

<script setup lang="ts">
  import { RouterLink } from 'vue-router'
  import { useAuthStore } from '@/stores/AuthStore'

  const authStore = useAuthStore()
</script>

<style scoped>

  nav {
    background-color: white;
    padding: 1rem;
    border-bottom: solid 1px #dddddd;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
  }

  a {
    color: #222222;
    text-decoration: none;
    margin-right: 1rem;
  }

  a:hover {
    text-decoration: underline;
  }

  .username {
    font-weight: bold;
    margin-right: 1rem;
  }

</style>
