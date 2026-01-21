import React, { useState, useEffect } from 'react'; //Хук useState позволит мне хранить и обновлять данные в реальном времени, например, введенные логины, выбранные ответы или результаты теста.
                                                    //  Хук useEffect использовался для автоматического выполнения запросов к API при открытии страницы, например, для мгновенной загрузки списка тестов или истории.
import { Link, useNavigate } from 'react-router-dom'; // Инструменты для переходов между страницами (Link — для ссылок, useNavigate — для защиты маршрута)
import { 
  List, 
  ListItem, 
  ListItemText, 
  Typography,
  Container,
  CircularProgress,
  Paper,
  Box,
  Button,
  Chip
} from '@mui/material';
import { testAPI } from '../services/api'; // Подключение модуля для запросов к Django (чтобы получить список тестов)

const TestList = () => {
  const [tests, setTests] = useState([]); // Состояние для хранения списка тестов, полученных с сервера
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // Функция для перенаправления пользователя (например, на страницу логина)
  
  // Достаем имя пользователя из памяти браузера, чтобы поприветствовать его
  const username = localStorage.getItem('username');

  useEffect(() => {
    // 1. Проверка авторизации (Защита маршрута)
    const token = localStorage.getItem('access_token');
    if (!token) {
      // Если токена нет, принудительно отправляем на страницу входа
      navigate('/login');
    } else {
      fetchTests();
    }
  }, [navigate]);// Следим за изменениями навигации

  // Функция для получения данных с бэкенда
  const fetchTests = async () => {
    try {
      const response = await testAPI.getTests(); // Вызов GET-запроса к /api/tests/
      setTests(response.data); // Записываем массив тестов из ответа сервера в состояние
    } catch (err) {
      console.error('Ошибка загрузки тестов:', err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Функция выхода (Logout)
  const handleLogout = () => {
    // Полная очистка данных пользователя и токенов
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  if (loading) {
    return (
      <Container className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
        <CircularProgress />
        <Typography>Загрузка доступных тестов...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" className="container">
      {/* Верхняя панель: Заголовок и приветствие */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" style={{ fontWeight: 900, marginBottom: '4px' }}>
            Тестирование
          </Typography>
          {/* Если имя пользователя есть в localStorage, выводим его на экран */}
          {username && (
            <Typography variant="body1" color="textSecondary">
              Добро пожаловать, <strong>{username}</strong>!
            </Typography>
          )}
        </Box>
        
        {/* Кнопки навигации */}
        <Box display="flex" gap={1}>
          <Button 
            component={Link} 
            to="/history" // Переход к компоненту History.js
            variant="outlined" 
            style={{ borderRadius: '12px', padding: '10px 20px', fontWeight: 600 }}
          >
            🕒 История
          </Button>
          <Button 
            onClick={handleLogout} 
            variant="contained" 
            color="error"
            style={{ borderRadius: '12px', padding: '10px 20px', fontWeight: 600 }}
          >
            Выйти
          </Button>
        </Box>
      </Box>

      {/* Список тестов */}
      <Paper elevation={0} style={{ background: 'transparent' }}>
        <List>
          {/* Перебираем массив тестов и создаем карточку для каждого */}
          {tests.map((test) => (
            <ListItem 
              key={test.id} 
              component={Link} 
              to={`/test/${test.id}`} // Динамическая ссылка на конкретный тест (например, /test/1)
              className="question-card" 
              button
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '25px', 
                marginBottom: '15px',
                borderRadius: '24px' 
              }}
            >
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="h5" style={{ fontWeight: 700, color: '#1e293b' }}>
                    {test.title}
                  </Typography>
                  {/*{test.category_name && (
                  <Chip 
                    label={test.category_name} 
                    size="small" 
                    color="primary" 
                    variant="soft"
                    style={{ backgroundColor: '#e0e7ff', color: '#4338ca', fontWeight: 700 }}
                  />
                )} */}
              </Box>
            }
                secondary={
                  <Typography variant="body1" color="textSecondary" style={{ marginTop: '8px' }}>
                    {test.description || 'Описание отсутствует'}
                  </Typography>
                }
              />
              <Chip 
                label={`Вопросов: ${test.questions?.length || 0}`} 
                variant="outlined"
                style={{ fontWeight: 600 }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {tests.length === 0 && (
        <Typography align="center" color="textSecondary" style={{ marginTop: '40px' }}>
          На данный момент доступных тестов нет. Пожалуйста, проверьте админ-панель.
        </Typography>
      )}
    </Container>
  );
};

export default TestList;