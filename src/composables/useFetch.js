import { ref } from 'vue'

export function useFetch() {
  const error = ref('')
  const isLoading = ref(false)

  const fetchData = async (url, options = {}) => {
    isLoading.value = true
    error.value = ''
    try {
      const response = await fetch(url, {
        ...options,
        body: options.body ? JSON.stringify(options.body) : null,
      })
      if (!response.ok) {
        throw new Error('Ошибка удаления данных')
      }
      return await response.json()
    } catch (ex) {
      error.value = ex.message
    } finally {
      isLoading.value = false
    }
  }

  return { error, isLoading, fetchData }
}
