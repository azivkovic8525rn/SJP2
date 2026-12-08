<template>
  <div class="canvas" @mouseup="stopPaint" @mouseleave="stopPaint">
    <div class="column" v-for="(column, x) in pixels" :key="x">
      <div
        class="pixel"
        v-for="(color, y) in column"
        :key="y"
        :style="{ backgroundColor: color }"
        @mousedown.prevent="startPaint(x, y)"
        @mouseenter="dragPaint(x, y)"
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

  const startPaint = (x: number, y: number) => {
    isPainting.value = true
    emit('paint', x, y)
  }

  const dragPaint = (x: number, y: number) => {
    if (isPainting.value) {
      emit('paint', x, y)
    }
  }

  const stopPaint = () => {
    isPainting.value = false
  }

</script>

<style scoped>

  .canvas {
    display: flex;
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

</style>
