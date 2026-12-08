<template>

  <div class="draw">
    <ToolPanel :tool="selectedTool" :color="selectedColor" :size="size" @tool="toggleTool" @color="selectColor" @size="changeSize" />

    <div class="editor">
      <div class="save">
        <input type="text" placeholder="Drawing name" v-model="name" @input="checkName" />
        <button @click="save">Save</button>
      </div>
      <p v-if="nameError" class="error">{{ nameError }}</p>
      <p v-if="message" :class="{ error: isError, success: !isError }">{{ message }}</p>

      <Canvas :pixels="visiblePixels" @paint="paint" />
    </div>
  </div>

</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { z } from 'zod'
  import Tool from '@/types/tool'
  import ToolPanel from '@/components/ToolPanel.vue'
  import Canvas from '@/components/Canvas.vue'
  import { usePictureStore } from '@/stores/PictureStore'

  const pictureStore = usePictureStore()
  const route = useRoute()
  const router = useRouter()

  const createPixels = () => {
    const matrix: string[][] = []

    for (let x = 0; x < 24; x++) {
      const column: string[] = []
      for (let y = 0; y < 24; y++) {
        column.push('#ffffff')
      }
      matrix.push(column)
    }

    return matrix
  }

  const pixels = ref<string[][]>(createPixels())
  const size = ref(16)

  const visiblePixels = computed(() => {
    return pixels.value.slice(0, size.value).map( column => column.slice(0, size.value) )
  })

  const selectedTool = ref<Tool | null>('pen')
  const selectedColor = ref('#000000')

  const name = ref('')
  const nameError = ref('')
  const message = ref('')
  const isError = ref(false)
  const loadedId = ref('')

  const nameSchema = z.string()
    .min(1, 'Name is required')
    .max(40, 'Name can have at most 40 characters')

  const toggleTool = (tool: Tool) => {
    if (selectedTool.value === tool) {
      selectedTool.value = null
    } else {
      selectedTool.value = tool
    }
  }

  const selectColor = (color: string) => {
    selectedColor.value = color
  }

  const changeSize = (newSize: number) => {
    size.value = newSize
  }

  const paint = (x: number, y: number) => {
    const pixelColumn = pixels.value[x]
    if (selectedTool.value === 'pen' && pixelColumn) {
      pixelColumn[y] = selectedColor.value
    } else if (selectedTool.value === 'eraser' && pixelColumn) {
      pixelColumn[y] = '#ffffff'
    }
  }

  const checkName = () => {
    const result = nameSchema.safeParse(name.value)
    nameError.value = result.success ? '' : result.error.issues[0]?.message || ''
  }

  const showMessage = (text: string, error: boolean) => {
    message.value = text
    isError.value = error
    setTimeout(() => {
      message.value = ''
    }, 3000)
  }

  const resetDrawing = () => {
    pixels.value = createPixels()
    size.value = 16
    name.value = ''
    nameError.value = ''
    loadedId.value = ''
  }

  const loadPicture = async (id: string) => {
    const error = await pictureStore.getPicture(id)

    if (error) {
      showMessage(error, true)
      return
    }

    const picture = pictureStore.picture
    if (!picture) {
      return
    }

    const newPixels = createPixels()
    for (let x = 0; x < picture.picture_data.length; x++) {
      const column = picture.picture_data[x]
      const newColumn = newPixels[x]
      if (column && newColumn) {
        for (let y = 0; y < column.length; y++) {
          newColumn[y] = column[y] || '#ffffff'
        }
      }
    }

    pixels.value = newPixels
    size.value = picture.picture_data.length
    name.value = picture.name
    nameError.value = ''
    loadedId.value = id
  }

  const save = async () => {
    checkName()

    if (nameError.value) {
      return
    }

    if (loadedId.value) {
      const error = await pictureStore.updatePicture(loadedId.value, {
        name: name.value,
        picture_data: visiblePixels.value
      })

      if (error) {
        showMessage(error, true)
      } else {
        showMessage('Drawing saved', false)
      }
    } else {
      const error = await pictureStore.createPicture(name.value, visiblePixels.value)

      if (error) {
        showMessage(error, true)
      } else {
        loadedId.value = pictureStore.newPictureId
        showMessage('Drawing saved', false)
        router.push({ name: 'drawPicture', params: { id: pictureStore.newPictureId } })
      }
    }
  }

  if (route.params.id) {
    loadPicture(String(route.params.id))
  }

  watch(() => route.params.id, (newId) => {
    if (!newId) {
      resetDrawing()
    } else if (String(newId) !== loadedId.value) {
      loadPicture(String(newId))
    }
  })

</script>

<style scoped>

  .draw {
    display: flex;
    align-items: flex-start;
  }

  .editor {
    display: flex;
    flex-direction: column;
  }

  .save {
    display: flex;
    margin-bottom: 0.5rem;
  }

  input {
    flex: 1;
    padding: 0.5rem;
    border: solid 1px #cccccc;
    border-radius: 4px;
  }

  button {
    margin-left: 0.5rem;
    padding: 0.5rem 1rem;
    background: #222222;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .error {
    margin: 0 0 0.5rem 0;
    color: #d32f2f;
    font-size: 0.9rem;
  }

  .success {
    margin: 0 0 0.5rem 0;
    color: #2e7d32;
    font-size: 0.9rem;
  }

</style>
