import axios from 'axios'; // Импортируем библиотеку Axios — это главный инструмент для отправки HTTP-запросов

const API_URL = 'http://localhost:8000/api'; // Базовый адрес твоего Django-сервера

const api = axios.create({
  baseURL: API_URL, // Настраиваем Axios так, чтобы он всегда знал основной адрес API
  headers: {
    'Content-Type': 'application/json', // Указываем, что мы будем обмениваться данными в формате JSON
  },
});

// Перехватчик запросов
api.interceptors.request.use(
  (config) => {
    // Перед тем как запрос уйдет на сервер, проверяем, есть ли у нас ключ доступа
    const token = localStorage.getItem('access_token');
    if (token) {
      // Если токен есть, добавляем его в заголовок Authorization (это наш "цифровой паспорт")
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error) // Если на этапе подготовки запроса произошла ошибка, возвращаем её
);

export default api; // Экспортируем настроенный экземпляр axios по умолчанию

// Объект для работы с авторизацией
export const authAPI = {
  login: (username, password) => 
    api.post('/token/', { username, password }), // Отправляем логин и пароль на /api/token/ для получения JWT
};

// Объект для работы с тестами
export const testAPI = {
  getTests: () => api.get('/tests/'), // Запрос на получение списка всех доступных тестов
  getTest: (id) => api.get(`/tests/${id}/`), // Запрос на получение конкретного теста с вопросами
  submitTest: (id, data) => 
    api.post(`/tests/${id}/submit/`, data),  // Отправка ответов пользователя на проверку
};

// Объект для работы с результатами
export const resultAPI = {
  getResults: () => api.get('/results/'), // Запрос на получение истории баллов текущего пользователя
};
