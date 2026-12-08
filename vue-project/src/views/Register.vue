<template>

  <div class="register">
    <h1>Register</h1>

    <p v-if="message" :class="{ error: isError, success: !isError }">{{ message }}</p>

    <form @submit.prevent="registerUser">
      <label for="username">Username</label>
      <input id="username" type="text" v-model="username" />
      <p v-if="usernameError" class="error">{{ usernameError }}</p>

      <label for="password">Password</label>
      <input id="password" type="password" v-model="password" />
      <p v-if="passwordError" class="error">{{ passwordError }}</p>

      <label for="confirm">Confirm password</label>
      <input id="confirm" type="password" v-model="confirm" />
      <p v-if="confirmError" class="error">{{ confirmError }}</p>

      <button type="submit">Register</button>
    </form>
  </div>

</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { z } from 'zod'
  import { useAuthStore } from '@/stores/AuthStore'

  const authStore = useAuthStore()
  const router = useRouter()

  const username = ref('')
  const password = ref('')
  const confirm = ref('')
  const usernameError = ref('')
  const passwordError = ref('')
  const confirmError = ref('')
  const message = ref('')
  const isError = ref(false)

  const usernameSchema = z.string()
    .min(1, 'Username is required')
    .min(2, 'Username must have at least 2 characters')
    .max(32, 'Username can have at most 32 characters')

  const passwordSchema = z.string()
    .min(1, 'Password is required')
    .min(8, 'Password must have at least 8 characters')
    .max(128, 'Password can have at most 128 characters')

  const confirmSchema = z.string()
    .min(1, 'Please repeat the password')
    .refine((value) => value === password.value, 'Passwords do not match')

  const checkUsername = () => {
    const result = usernameSchema.safeParse(username.value)
    usernameError.value = result.success ? '' : result.error.issues[0]?.message || ''
  }

  const checkPassword = () => {
    const result = passwordSchema.safeParse(password.value)
    passwordError.value = result.success ? '' : result.error.issues[0]?.message || ''
  }

  const checkConfirm = () => {
    const result = confirmSchema.safeParse(confirm.value)
    confirmError.value = result.success ? '' : result.error.issues[0]?.message || ''
  }

  watch(username, checkUsername)
  watch(password, () => {
    checkPassword()
    if (confirm.value) {
      checkConfirm()
    }
  })
  watch(confirm, checkConfirm)

  const showMessage = (text: string, error: boolean) => {
    message.value = text
    isError.value = error
    setTimeout(() => {
      message.value = ''
    }, 3000)
  }

  const registerUser = async () => {
    checkUsername()
    checkPassword()
    checkConfirm()

    if (usernameError.value || passwordError.value || confirmError.value) {
      return
    }

    const error = await authStore.register(username.value, password.value)

    if (error) {
      showMessage(error, true)
    } else {
      showMessage('Account created', false)
      setTimeout(() => {
        router.push({ name: 'login' })
      }, 2000)
    }
  }

</script>

<style scoped>

  .register {
    width: 20rem;
  }

  form {
    display: flex;
    flex-direction: column;
  }

  label {
    margin-top: 0.75rem;
    margin-bottom: 0.25rem;
  }

  input {
    padding: 0.5rem;
    border: solid 1px #cccccc;
    border-radius: 4px;
  }

  button {
    margin-top: 1rem;
    padding: 0.5rem;
    background: #222222;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .error {
    margin: 0.25rem 0 0 0;
    color: #d32f2f;
    font-size: 0.9rem;
  }

  .success {
    margin: 0.25rem 0 0 0;
    color: #2e7d32;
    font-size: 0.9rem;
  }

</style>
