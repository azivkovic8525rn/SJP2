<template>

  <div class="gallery">
    <h1>Gallery</h1>

    <button v-if="author" class="remove" @click="removeFilter">Remove filter</button>

    <Suspense :timeout="0">
      <PictureList :key="page + '-' + author" :page="page" :author="author" />
      <template #fallback>Loading...</template>
    </Suspense>

    <div class="pagination">
      <button :disabled="page <= 1" @click="changePage(page - 1)">Previous</button>
      <span>Page {{ page }}</span>
      <button :disabled="page * 10 >= pictureStore.total" @click="changePage(page + 1)">Next</button>
    </div>
  </div>

</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import PictureList from '@/components/PictureList.vue'
  import { usePictureStore } from '@/stores/PictureStore'

  const route = useRoute()
  const router = useRouter()
  const pictureStore = usePictureStore()

  const page = computed(() => {
    const value = Number(route.query.page)
    return value >= 1 ? value : 1
  })

  const author = computed(() => {
    return route.query.author ? String(route.query.author) : ''
  })

  const changePage = (newPage: number) => {
    if (author.value) {
      router.push({ name: 'gallery', query: { page: newPage, author: author.value } })
    } else {
      router.push({ name: 'gallery', query: { page: newPage } })
    }
  }

  const removeFilter = () => {
    router.push({ name: 'gallery' })
  }

</script>

<style scoped>

  .gallery {
    width: 60rem;
  }

  .pagination {
    display: flex;
    align-items: center;
    margin-top: 1rem;
  }

  .pagination span {
    margin: 0 1rem;
  }

  button {
    padding: 0.5rem 1rem;
    background-color: white;
    color: #222222;
    border: solid 1px #cccccc;
    border-radius: 5px;
    cursor: pointer;
  }

  .remove {
    margin-bottom: 1rem;
  }

  button:disabled {
    color: #aaaaaa;
    cursor: default;
  }

</style>
