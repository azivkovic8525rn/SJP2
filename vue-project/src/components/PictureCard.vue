<template>
  <div class="card">
    <RouterLink :to="{ name: 'drawPicture', params: { id: picture.picture_id } }">
      <div class="thumbnail">
        <div class="column" v-for="(column, x) in picture.picture_data" :key="x">
          <div
            class="pixel"
            v-for="(color, y) in column"
            :key="y"
            :style="{ backgroundColor: color }"
          ></div>
        </div>
      </div>
    </RouterLink>

    <div v-if="editing" class="rename">
      <input type="text" v-model="newName" @input="checkName" />
      <p v-if="nameError" class="error">{{ nameError }}</p>
      <div class="buttons">
        <button @click="saveName">Save</button>
        <button @click="cancelEdit">Cancel</button>
      </div>
    </div>
    <RouterLink v-else class="name" :to="{ name: 'drawPicture', params: { id: picture.picture_id } }">
      {{ picture.name }}
    </RouterLink>

    <RouterLink class="author" :to="{ name: 'gallery', query: { author: picture.author.user_id } }">
      {{ picture.author.username }}
    </RouterLink>
    <p>{{ formatDate(picture.created_at) }}</p>

    <div v-if="authStore.user_id === picture.author.user_id && !editing" class="buttons">
      <button @click="startEdit">Rename</button>
      <Dialog @confirm="deletePicture">Are you sure you want to delete "{{ picture.name }}"?</Dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import { z } from 'zod'
  import Picture from '@/types/picture'
  import Dialog from '@/components/Dialog.vue'
  import { useAuthStore } from '@/stores/AuthStore'

  const props = defineProps<{
    picture: Picture
  }>()

  const emit = defineEmits()

  const authStore = useAuthStore()

  const editing = ref(false)
  const newName = ref('')
  const nameError = ref('')

  const nameSchema = z.string()
    .min(1, 'Name is required')
    .max(40, 'Name can have at most 40 characters')

  const formatDate = (value: string) => {
    const date = new Date(value)
    return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`
  }

  const checkName = () => {
    const result = nameSchema.safeParse(newName.value)
    nameError.value = result.success ? '' : result.error.issues[0]?.message || ''
  }

  const startEdit = () => {
    newName.value = props.picture.name
    nameError.value = ''
    editing.value = true
  }

  const cancelEdit = () => {
    editing.value = false
  }

  const saveName = () => {
    checkName()

    if (nameError.value) {
      return
    }

    emit('rename', props.picture.picture_id, newName.value)
    editing.value = false
  }

  const deletePicture = () => {
    emit('delete', props.picture.picture_id)
  }

</script>

<style scoped>

  .card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 10rem;
    padding: 0.75rem;
    margin: 0 1rem 1rem 0;
    background-color: white;
    border: solid 1px #dddddd;
    border-radius: 5px;
  }

  .thumbnail {
    display: flex;
    border: solid 1px #dddddd;
  }

  .column {
    display: flex;
    flex-direction: column;
  }

  .pixel {
    width: 4px;
    height: 4px;
  }

  .name {
    margin-top: 0.5rem;
    color: #222222;
    font-weight: bold;
    text-decoration: none;
  }

  .name:hover {
    text-decoration: underline;
  }

  .author {
    margin-top: 0.25rem;
    color: #555555;
    font-size: 0.9rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    color: #555555;
    font-size: 0.9rem;
  }

  .rename {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin-top: 0.5rem;
  }

  .rename input {
    padding: 0.25rem;
    border: solid 1px #cccccc;
    border-radius: 4px;
  }

  .buttons {
    display: flex;
    margin-top: 0.5rem;
  }

  button {
    margin-right: 0.5rem;
    padding: 0.25rem 0.75rem;
    background-color: white;
    color: #222222;
    border: solid 1px #cccccc;
    border-radius: 5px;
    cursor: pointer;
  }

  .error {
    color: #d32f2f;
  }

</style>
