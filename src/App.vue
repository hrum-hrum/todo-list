<script setup>
import { reactive, computed, onBeforeMount } from 'vue'

import TodoFooter from './components/TodoFooter.vue'
import TodoList from './components/TodoList.vue'
import TodoForm from './components/TodoForm.vue'

import { useFetch } from './composables/useFetch'
import Preloader4 from './components/Preloader4.vue'

// const error = ref('')
// const isLoading = ref(false)
let todos = reactive([])
const { error, isLoading, fetchData } = useFetch()

// const fetchTodo = async () => {
//   error.value = ''
//   isLoading.value = true
//   try {
//     var response = await fetch('http://localhost:3000/todos')

//     if (!response.ok) {
//       throw new Error('Ошибка получения данных')
//     }
//     const data = await response.json()
//     //todos.push(...data)
//     todos.splice(0, todos.length, ...data)
//   } catch (ex) {
//     error.value = ex.message
//   } finally {
//     isLoading.value = false
//   }
// }
const fetchTodo = async () => {
  const data = await fetchData('http://localhost:3000/todos')
  todos.splice(0, todos.length, ...data)
}

const removeTodo = async (id, withFetch = true) => {
  fetchData(`http://localhost:3000/todos/${id}`, { method: 'DELETE' }).then(async () => {
    if (withFetch) {
      await fetchTodo()
    }
  })
}

const addTodo = async (todoTitle) => {
  const newTodo = {
    id: Date.now().toString(),
    text: todoTitle,
    completed: false,
  }

  fetchData(`http://localhost:3000/todos`, {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: newTodo,
  }).then(async () => {
    await fetchTodo()
  })
}

const completeTodo = async (todo) => {
  await fetchData(`http://localhost:3000/todos/${todo.id}`, {
    method: 'PATCH',
    headers: { 'Content-type': 'application/json' },
    body: { ...todo, completed: !todo.completed },
  }).then(async () => {
    await fetchTodo()
  })
}

const clearCompleted = async () => {
  error.value = ''
  isLoading.value = true

  const toDeleteTasks = todos.map((item) => {
    if (item.completed) {
      var response = fetch(`http://localhost:3000/todos/${item.id}`, { method: 'DELETE' })
      // if (!response.ok) {
      //   throw new Error('Ошибка удаления данных')
      // }
      return response
    }
  })

  Promise.all(toDeleteTasks)
    .then((responses) => {
      // Массив результатов выполнения промисов
      responses.forEach((resp) => {
        console.log(resp)
      })

      fetchTodo().then(() => (isLoading.value = false))
    })
    .catch((ex) => {
      console.error(ex)
      error.value = ex.message
      isLoading.value = false
    })
}

// function clearAll() {
//   todos.splice(0, todos.value.length)
// }
const clearAll = async () => {
  error.value = ''
  isLoading.value = true

  const toDeleteTasks = todos.map((item) => {
    var response = fetch(`http://localhost:3000/todos/${item.id}`, { method: 'DELETE' })
    // if (!response.ok) {
    //   throw new Error('Ошибка удаления данных')
    // }
    return response
  })

  Promise.all(toDeleteTasks)
    .then((responses) => {
      // Массив результатов выполнения промисов
      responses.forEach((resp) => {
        console.log(resp)
      })

      fetchTodo().then(() => (isLoading.value = false))
    })
    .catch((ex) => {
      console.error(ex)
      error.value = ex.message
      isLoading.value = false
    })
}

const remainingTodos = computed(() => {
  return todos.filter((todo) => !todo.completed).length
})

onBeforeMount(() => {
  fetchTodo()
})
</script>

<template>
  <main>
    <div class="container todo-app">
      <h1 class="title">Todo List</h1>

      <div v-if="!isLoading">
        <h4 v-if="error" class="message--error">Произошла ошибка: {{ error }}</h4>
        <TodoForm @add-todo="addTodo" />
        <TodoList :todos="todos" @complete-todo="completeTodo" @remove-todo="removeTodo" />
        <TodoFooter
          v-if="todos.length"
          :remaining-todos="remainingTodos"
          @clear-all="clearAll"
          @clear-completed="clearCompleted"
        />
      </div>
      <div v-else class="loader">
        <Preloader4 />
      </div>
    </div>
  </main>
</template>

<style src="./App.css"></style>
