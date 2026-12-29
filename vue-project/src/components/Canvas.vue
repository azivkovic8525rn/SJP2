<template>
  <div class="canvas" @mouseup="stopPaint" @mouseleave="leaveCanvas">
    <div class="column" v-for="(column, x) in pixels" :key="x">
      <div
        class="pixel"
        v-for="(color, y) in column"
        :key="y"
        :style="{ backgroundColor: color }"
        @mousedown.prevent="startPaint(x, y)"
        @mouseenter="enterPixel(x, y)"
      ></div>
    </div>

    <div
      class="cursor"
      v-for="item in visibleCursors"
      :key="item.user_id"
      :style="{ left: item.x * 25 + 'px', top: item.y * 25 + 'px', borderColor: getColor(item.user_id) }"
    >
      <span class="username" :style="{ backgroundColor: getColor(item.user_id) }">{{ item.username }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import Cursor from '@/types/cursor'

  const props = defineProps<{
    pixels: string[][],
    cursors: Cursor[]
  }>()

  const emit = defineEmits()

  const isPainting = ref(false)

  const visibleCursors = computed(() => {
    return props.cursors.filter( item => item.x < props.pixels.length && item.y < props.pixels.length )
  })

  const cursorColors = ['#e91e63', '#ff9800', '#9c27b0', '#009688', '#795548', '#03a9f4', '#8bc34a', '#607d8b']
  const userIds: string[] = []

  const getColor = (userId: string) => {
    if (!userIds.includes(userId)) {
      userIds.push(userId)
    }

    return cursorColors[userIds.indexOf(userId) % cursorColors.length]
  }

  const startPaint = (x: number, y: number) => {
    isPainting.value = true
    emit('paint', x, y)
  }

  const enterPixel = (x: number, y: number) => {
    emit('cursor', x, y)

    if (isPainting.value) {
      emit('paint', x, y)
    }
  }

  const stopPaint = () => {
    isPainting.value = false
  }

  const leaveCanvas = () => {
    stopPaint()
    emit('leave')
  }

</script>

<style scoped>

  .canvas {
    display: flex;
    position: relative;
    align-self: flex-start;
    border-top: solid 1px #dddddd;
    border-left: solid 1px #dddddd;
  }

  .column {
    display: flex;
    flex-direction: column;
  }

  .pixel {
    width: 25px;
    height: 25px;
    box-sizing: border-box;
    border-right: solid 1px #dddddd;
    border-bottom: solid 1px #dddddd;
  }

  .cursor {
    position: absolute;
    width: 25px;
    height: 25px;
    box-sizing: border-box;
    border: solid 3px;
    pointer-events: none;
  }

  .username {
    position: absolute;
    top: 100%;
    left: 100%;
    padding: 0.1rem 0.3rem;
    color: #ffffff;
    border-radius: 4px;
    font-size: 0.75rem;
    white-space: nowrap;
  }

</style>
