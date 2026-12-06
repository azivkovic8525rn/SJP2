<template>
  <div class="canvas" @mouseup="stopPaint" @mouseleave="stopPaint">
    <div class="row" v-for="(row, rowIndex) in pixels" :key="rowIndex">
      <div
        class="pixel"
        v-for="(color, colIndex) in row"
        :key="colIndex"
        :style="{ backgroundColor: color }"
        @mousedown.prevent="startPaint(rowIndex, colIndex)"
        @mouseenter="dragPaint(rowIndex, colIndex)"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'

  defineProps<{
    pixels: string[][]
  }>()

  const emit = defineEmits()

  const isPainting = ref(false)

  const startPaint = (row: number, col: number) => {
    isPainting.value = true
    emit('paint', row, col)
  }

  const dragPaint = (row: number, col: number) => {
    if (isPainting.value) {
      emit('paint', row, col)
    }
  }

  const stopPaint = () => {
    isPainting.value = false
  }

</script>

<style scoped>

  .canvas {
    display: flex;
    flex-direction: column;
    border-top: solid 1px #dddddd;
    border-left: solid 1px #dddddd;
  }

  .row {
    display: flex;
  }

  .pixel {
    width: 25px;
    height: 25px;
    box-sizing: border-box;
    border-right: solid 1px #dddddd;
    border-bottom: solid 1px #dddddd;
  }

</style>
