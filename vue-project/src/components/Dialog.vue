<template>
  <div>
    <button type="button" class="button" @click="showModal = true">Delete</button>

    <Teleport to="body">
      <div v-if="showModal" class="background" @click.self="showModal = false">
        <div class="modal">
          <p>
            <slot>Are you sure?</slot>
          </p>
          <div class="buttons">
            <button type="button" class="button danger" @click="confirm">Delete</button>
            <button type="button" class="button" @click="showModal = false">Cancel</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'

  const emit = defineEmits()

  const showModal = ref(false)

  const confirm = () => {
    showModal.value = false
    emit('confirm')
  }

</script>

<style scoped>

  .button {
    margin-right: 0.5rem;
    padding: 0.25rem 0.75rem;
    background-color: white;
    color: #222222;
    border: solid 1px #cccccc;
    border-radius: 5px;
    cursor: pointer;
  }

  .danger {
    background-color: #d32f2f;
    color: white;
    border-color: #d32f2f;
  }

  .background {
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    z-index: 1;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
  }

  .modal {
    background-color: white;
    padding: 1.5rem;
    border-radius: 5px;
  }

  .modal p {
    margin-top: 0;
  }

  .buttons {
    display: flex;
    justify-content: flex-end;
  }

</style>
