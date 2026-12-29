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

      <Canvas :pixels="visiblePixels" :cursors="cursors" @paint="paint" @cursor="moveCursor" @leave="leaveCanvas" />
    </div>
  </div>

</template>

<script setup lang="ts">
  import { ref, computed, watch, onUnmounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { z } from 'zod'
  import Tool from '@/types/tool'
  import Cursor from '@/types/cursor'
  import errorMessages from '@/utils/errorMessages'
  import ToolPanel from '@/components/ToolPanel.vue'
  import Canvas from '@/components/Canvas.vue'
  import { usePictureStore } from '@/stores/PictureStore'
  import { useAuthStore } from '@/stores/AuthStore'
  import { useSocketStore } from '@/stores/SocketStore'

  const pictureStore = usePictureStore()
  const authStore = useAuthStore()
  const socketStore = useSocketStore()
  const { socket } = socketStore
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
  const cursors = ref<Cursor[]>([])
  const isNew = ref(false)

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

    if (socketStore.isConnected) {
      socket.emit('size:change', newSize)
    }
  }

  const setPixel = (x: number, y: number, color: string) => {
    const pixelColumn = pixels.value[x]
    if (pixelColumn) {
      pixelColumn[y] = color
    }
  }

  const paint = (x: number, y: number) => {
    if (!selectedTool.value) {
      return
    }

    const color = selectedTool.value === 'pen' ? selectedColor.value : '#ffffff'
    setPixel(x, y, color)

    if (socketStore.isConnected) {
      socket.emit('pixel:paint', { x, y, color })
    }
  }

  const moveCursor = (x: number, y: number) => {
    if (socketStore.isConnected) {
      socket.emit('cursor:move', { x, y })
    }
  }

  const leaveCanvas = () => {
    if (socketStore.isConnected) {
      socket.emit('cursor:leave')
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

  const sendDrawing = (serverPixels: string[][]) => {
    socket.emit('size:change', size.value)

    pixels.value.forEach((column, x) => {
      column.forEach((color, y) => {
        if (serverPixels[x]?.[y] !== color) {
          socket.emit('pixel:paint', { x, y, color })
        }
      })
    })
  }

  const bindEvents = () => {
    socketStore.bindEvents()

    socket.on('connect', () => {
      socket.emit('picture:join', loadedId.value, (data: any) => {
        if (data.failed) {
          showMessage(errorMessages[data.code] || 'Something went wrong', true)
          return
        }

        cursors.value = data.cursors

        if (isNew.value) {
          isNew.value = false
          sendDrawing(data.pixels)
          return
        }

        pixels.value = data.pixels
        size.value = data.size
      })
    })

    socket.on('disconnect', () => {
      cursors.value = []
    })

    socket.on('connect_error', (error: Error) => {
      if (error.message === 'NOT_AUTHENTICATED') {
        authStore.logout()
        router.push({ name: 'login' })
      }
    })

    socket.on('pixel:painted', (data: { x: number, y: number, color: string }) => {
      setPixel(data.x, data.y, data.color)
    })

    socket.on('size:changed', (newSize: number) => {
      size.value = newSize
    })

    socket.on('cursor:moved', (cursor: Cursor) => {
      cursors.value = cursors.value.filter( item => item.user_id !== cursor.user_id )
      cursors.value.push(cursor)
    })

    socket.on('cursor:left', (userId: string) => {
      cursors.value = cursors.value.filter( item => item.user_id !== userId )
    })

    socket.on('picture:deleted', () => {
      const deletedId = loadedId.value
      showMessage('This drawing was deleted by its author', true)
      setTimeout(() => {
        if (route.params.id === deletedId) {
          router.push({ name: 'gallery' })
        }
      }, 2000)
    })
  }

  const resetDrawing = () => {
    pixels.value = createPixels()
    size.value = 16
    name.value = ''
    nameError.value = ''
    loadedId.value = ''
  }

  const loadPicture = async (id: string) => {
    isNew.value = false

    const error = await pictureStore.getPicture(id)

    if (route.params.id !== id) {
      return
    }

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

    socketStore.connect()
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

  bindEvents()

  if (route.params.id) {
    loadPicture(String(route.params.id))
  }

  watch(() => route.params.id, (newId) => {
    socketStore.disconnect()

    if (!newId) {
      resetDrawing()
    } else if (String(newId) !== loadedId.value) {
      loadPicture(String(newId))
    } else {
      isNew.value = true
      socketStore.connect()
    }
  })

  onUnmounted(() => {
    socketStore.disconnect()
    socket.off()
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
