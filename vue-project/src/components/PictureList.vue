<template>
  <p v-if="message" :class="{ error: isError, success: !isError }">{{ message }}</p>

  <p v-if="error" class="error">{{ error }}</p>
  <p v-else-if="pictureStore.pictures.length === 0">No drawings yet.</p>
  <div v-else class="list">
    <PictureCard
      v-for="item in pictureStore.pictures"
      :key="item.picture_id"
      :picture="item"
      @rename="renamePicture"
      @delete="deletePicture"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import PictureCard from '@/components/PictureCard.vue'
  import { usePictureStore } from '@/stores/PictureStore'

  const props = defineProps<{
    page: number,
    author: string
  }>()

  const pictureStore = usePictureStore()

  const message = ref('')
  const isError = ref(false)

  const showMessage = (text: string, error: boolean) => {
    message.value = text
    isError.value = error
    setTimeout(() => {
      message.value = ''
    }, 3000)
  }

  const renamePicture = async (id: string, name: string) => {
    const error = await pictureStore.updatePicture(id, { name })

    if (error) {
      showMessage(error, true)
    } else {
      showMessage('Drawing renamed', false)
    }
  }

  const deletePicture = async (id: string) => {
    const error = await pictureStore.deletePicture(id)

    if (error) {
      showMessage(error, true)
    } else {
      await pictureStore.getPictures(props.page, props.author)
      showMessage('Drawing deleted', false)
    }
  }

  const error = await pictureStore.getPictures(props.page, props.author)

</script>

<style scoped>

  .list {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .error {
    color: #d32f2f;
  }

  .success {
    color: #2e7d32;
  }

</style>
