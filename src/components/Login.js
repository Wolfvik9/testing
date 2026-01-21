import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Хук для программного перенаправления пользователя (например, на главную после входа)
import { Container, Paper, TextField, Button, Typography, Box, Alert } from '@mui/material';// Готовые визуальные компоненты для красивой формы
import { authAPI } from '../services/api'; // Импорт функций для отправки запроса авторизации к бэкенд

const Login = () => {
  // Создаем переменные для хранения того, что пишет пользователь
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // Запишем текст ошибки, если логин/пароль неверные
  const [loading, setLoading] = useState(false); // Состояние "загрузки", чтобы заблокировать кнопку после нажатия
  const navigate = useNavigate(); // функция-навигатор

  // Основная функция, при нажатии кнопки "Войти"
  const handleSubmit = async (e) => {
    e.preventDefault(); // Отменяем стандартную перезагрузку страницы браузером
    setError(''); // Сбрасываем старые ошибки перед новой попыткой
    setLoading(true); // Включаем режим загрузки

    try {
      // Отправляем логин и пароль на сервер (Django) через REST API:
      const response = await authAPI.login(username, password);
      // Если сервер ответил "ОК", сохраняем полученные JWT-токены в память браузера:
      localStorage.setItem('access_token', response.data.access); //Ключ для доступа к данным 
      localStorage.setItem('refresh_token', response.data.refresh); // Ключ для обновления доступа
      localStorage.setItem('username', username); // Сохраняем имя, чтобы отобразить его в шапке сайта
      navigate('/'); // После успешного входа перекидываем пользователя на главную страницу с тестами
    } catch (err) {
      setError('Неверное имя пользователя или пароль');
    } finally {
      setLoading(false); //Выключение режима загрузки
    }
  };

  return (
    <Container maxWidth="sm" style={{ marginTop: '50px' }}>
      <Paper elevation={3} style={{ padding: '30px' }}>
        <Typography variant="h4" gutterBottom align="center">Вход в систему</Typography>
        <form onSubmit={handleSubmit}> {/* При отправке формы сработает функция handleSubmit */}
          <Box mb={3}><TextField fullWidth label="Имя пользователя" value={username} onChange={(e) => setUsername(e.target.value)} required /></Box>
          <Box mb={3}><TextField fullWidth label="Пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Box>
          {error && <Alert severity="error" style={{ marginBottom: '20px' }}>{error}</Alert>}
          <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={loading}>
            {loading ? 'Загрузка...' : 'Войти'}
          </Button>
        </form>
        <Box mt={2} textAlign="center">
          <Typography variant="body2">
            Нет аккаунта?{' '}
            <Button 
              onClick={() => navigate('/register')} 
              color="primary" 
              style={{ textTransform: 'none', fontWeight: 'bold' }}
            >
              Зарегистрироваться
            </Button>
          </Typography>
        </Box>
        <Box mt={3} textAlign="center">
          <Typography variant="body2" color="textSecondary">Тестовый пользователь: student1</Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;
