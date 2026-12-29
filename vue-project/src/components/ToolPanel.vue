<template>
  <div class="panel">
    <button :class="{ active: tool === 'pen' }" @click="selectTool('pen')">Pen</button>
    <button :class="{ active: tool === 'eraser' }" @click="selectTool('eraser')">Eraser</button>

    <div
      class="color"
      v-for="item in colors"
      :key="item"
      :class="{ selected: item === color }"
      :style="{ backgroundColor: item }"
      @click="selectColor(item)"
    ></div>

    <div class="size">
      <button :disabled="size <= 1" @click="decreaseSize">-</button>
      <input type="number" min="1" max="24" v-model.number="sizeInput" @keyup.enter="applySize" />
      <button :disabled="size >= 24" @click="increaseSize">+</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { z } from 'zod'
  import Tool from '@/types/tool'

  const props = defineProps<{
    tool: Tool | null,
    color: string,
    size: number
  }>()

  const emit = defineEmits()

  const colors = ['#000000', '#ffffff', '#ff0000', '#0000ff', '#00ff00']

  const sizeInput = ref(props.size)

  const sizeSchema = z.number().int().min(1).max(24)

  watch(() => props.size, (newSize: number) => {
    sizeInput.value = newSize
  })

  const selectTool = (tool: Tool) => {
    emit('tool', tool)
  }

  const selectColor = (color: string) => {
    emit('color', color)
  }

  const decreaseSize = () => {
    emit('size', props.size - 1)
  }

  const increaseSize = () => {
    emit('size', props.size + 1)
  }

  const applySize = () => {
    let newSize = Math.round(Number(sizeInput.value))

    if (!sizeSchema.safeParse(newSize).success) {
      newSize = newSize > 24 ? 24 : 1
    }

    sizeInput.value = newSize
    emit('size', newSize)
  }

</script>

<style scoped>

  .panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.5rem;
    margin-right: 1rem;
    background-color: white;
    border: solid 1px #dddddd;
    border-radius: 5px;
  }

  button {
    padding: 0.5rem 1rem;
    margin-bottom: 0.5rem;
    background-color: white;
    color: #222222;
    border: solid 1px #cccccc;
    border-radius: 5px;
    width: 100%;
  }

  .active {
    background-color: #222222;
    color: white;
  }

  .color {
    width: 25px;
    height: 25px;
    margin-top: 0.5rem;
    box-sizing: border-box;
    border: solid 1px #cccccc;
    border-radius: 5px;
  }

  .selected {
    border: solid 3px #222222;
  }

  .size {
    display: flex;
    align-items: center;
    margin-top: 1rem;
  }

  .size button {
    width: auto;
    margin: 0;
    padding: 0.25rem 0.5rem;
  }

  .size input {
    width: 3rem;
    margin: 0 0.25rem;
    padding: 0.25rem;
    text-align: center;
  }

</style>
