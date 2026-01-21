import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Подключаем Link для навигации между страницами без перезагрузки (принцип SPA)
import { 
  Container, Typography, Paper, Box, CircularProgress, 
  Button, List, Chip, Alert 
} from '@mui/material'; // Импортируем готовые красивые компоненты из библиотеки Material UI (кнопки, списки, карточки)
import { resultAPI } from '../services/api'; // Импортируем сервис отправки, который умеет отправлять запросы в Django

const History = () => {
  // Создаем переменные состояния:
  const [results, setResults] = useState([]); //Тут будут храниться результаты тестов пользователя, ИЗНАЧАЛЬНО ПУСТОЙ МАССИВ
  const [loading, setLoading] = useState(true); //Состояние загрузки
  const [error, setError] = useState(''); //Состояние ошибки

  useEffect(() => {
    // Эта функция сработает автоматически один раз при открытии страницы
    const fetchHistory = async () => {
      try {
        setLoading(true); // Включаем индикатор загрузки
        const response = await resultAPI.getResults(); // Делаем GET-запрос к REST API (путь /api/results/)
        setResults(response.data); // Сохраняем полученный массив результатов в состояние
      } catch (err) {
        setError('Не удалось загрузить историю результатов. Убедитесь, что вы авторизованы.');
        console.error('Ошибка загрузки истории:', err);
      } finally {
        setLoading(false); // Выключаем индикатор загрузки
      }
    };
    fetchHistory();
  }, []);

  // Если данные еще грузятся, показываем крутящийся индикатор
  if (loading) return (
    <Container className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
      <CircularProgress /><Typography>Загрузка истории...</Typography>
    </Container>
  );

  return (
    <Container maxWidth="md" className="container">
      <Typography variant="h4" style={{ fontWeight: 900, marginBottom: '40px' }}>
        Мои результаты
      </Typography>

      {/* Если возникла ошибка, показываем красный блок Alert */}
      {error && <Alert severity="error" style={{ marginBottom: '20px' }}>{error}</Alert>}

      {/* Проверка, если результатов нет вообще (список пуст) */} 
      {results.length === 0 ? (
        <Paper elevation={0} className="question-card" style={{ textAlign: 'center' }}>
          <Typography variant="h6">Вы еще не прошли ни одного теста</Typography>
          <Button component={Link} to="/" variant="contained" className="submit-btn" style={{ width: 'auto', marginTop: '20px' }}>
            Выбрать тест
          </Button>
        </Paper>
      ) : (
        /* Если результаты есть, перебираем их через .map() и создаем карточку для каждого */
        <List>
          {results.map((res) => (
            <Box key={res.id} className="question-card" style={{ padding: '0', overflow: 'hidden', marginBottom: '20px' }}>
              <div className="question-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" component="h3" style={{ fontWeight: 700 }}>
                  {/* Выводим название теста, которое из serializers.py в Django */}
                  {res.test_title || `Тест #${res.test}`}
                </Typography>
                
                {/* Цветной значок с процентом успеха, percentage из serializers.py */}
                <Chip 
                  label={`${res.percentage > 0 ? Math.round(res.percentage) : Math.round((res.score / (res.total_questions || 1)) * 100)}%`} 
                  style={{ fontWeight: 700, backgroundColor: 'var(--primary)', color: 'white' }}
                />
              </div>

              <div className="question-content">
                <Typography variant="body1">
                  {/* Теперь выводится "Баллы: 3 из 5" из serializers.py  */}
                  Баллы: <strong>{res.score}</strong> из {res.total_questions || '—'}
                </Typography>
                 <Typography variant="body2" color="textSecondary" style={{ marginTop: '4px' }}>
                  Успешность: <strong>{res.percentage}%</strong>
                 </Typography>
                <Typography variant="body2" color="textSecondary" style={{ marginTop: '8px' }}>
                  Дата прохождения: {new Date(res.completed_at).toLocaleString()}
                </Typography>
              </div>
            </Box>
          ))}
        </List>
      )}

      {/* Кнопка возврата на главную */}
      <Box mt={4} textAlign="center">
        <Button component={Link} to="/" variant="outlined" style={{ borderRadius: '12px', padding: '10px 25px' }}>
          Вернуться к тестам
        </Button>
      </Box>
    </Container>
  );
};

export default History;