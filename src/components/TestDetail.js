import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom'; // Инструменты для получения ID теста из ссылки и переходов между страницами
import { 
  Container, Typography, Paper, Button, Radio, 
  RadioGroup, FormControlLabel, FormControl,
  CircularProgress, Box, Alert, Divider
} from '@mui/material'; // Красивые компоненты интерфейса (кнопки, радио-кнопки, индикаторы)
import { testAPI } from '../services/api'; // Импорт функций для общения с бэкендом (загрузка и отправка теста)

const TestDetail = () => {
  const { id } = useParams(); // Извлекаем ID теста из URL
  const navigate = useNavigate(); // Функция для принудительного перехода на другую страницу
  const [test, setTest] = useState(null); // Здесь храним данные теста (вопросы, варианты)
  const [loading, setLoading] = useState(true); // Загружается ли сейчас тест?
  const [answers, setAnswers] = useState({}); // Объект для хранения ответов пользователя: {id_вопроса: id_варианта}
  const [submitting, setSubmitting] = useState(false); // Состояние процесса отправки ответов на сервер
  const [result, setResult] = useState(null); // Запишем ответ от сервера после проверки (баллы и проценты)
  const [error, setError] = useState(''); // Для хранения текста ошибок

  // Загрузка данных теста
  const fetchTest = useCallback(async () => {
    try {
      setLoading(true); // Показываем индикатор загрузки
      const response = await testAPI.getTest(id); // Запрос к API: GET /api/tests/id/
      setTest(response.data); // Сохраняем полученный тест в состояние
      
      // Создаем заготовку для ответов (изначально всё null)
      const initialAnswers = {};
      response.data.questions.forEach(q => {
        initialAnswers[q.id] = null;
      });
      setAnswers(initialAnswers);
    } catch (err) {
      setError('Ошибка загрузки теста. Возможно, он еще не создан в админке.');
      console.error('Ошибка:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Проверяем токен перед загрузкой, вошел ли пользователь
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login'); // Если нет — выгоняем на страницу входа
    } else {
      fetchTest(); // Если да — загружаем вопросы
    }
  }, [fetchTest, navigate]);

  // Функция срабатывает при клике на вариант ответа:
  const handleAnswerChange = (questionId, optionId) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  // Функция отправки теста
const handleSubmit = async () => {
  const unanswered = Object.values(answers).filter(a => a === null).length;
  if (unanswered > 0) {
    setError(`Пожалуйста, ответьте на все вопросы.`);
    return;
  }

  try {
    setSubmitting(true);
    
    // Превращаем ID в числа перед отправкой
    const formattedAnswers = Object.entries(answers).map(([qId, optId]) => ({
      question_id: parseInt(qId),
      option_id: parseInt(optId)
    }));

    // Отправка на сервер(REST API): POST запроса
    const response = await testAPI.submitTest(id, { answers: formattedAnswers });
    setResult(response.data); // Получаем баллы и проценты от views.py
  } catch (err) {
    setError('Ошибка при отправке результатов.');
  } finally {
    setSubmitting(false);
  }
};

  // Расчет прогресса для полоски сверху
  const calculateProgress = () => {
    if (!test || !test.questions) return 0;
    const answeredCount = Object.values(answers).filter(a => a !== null).length;
    return (answeredCount / test.questions.length) * 100;
  };

  if (loading) return (
    <Container className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
      <CircularProgress />
      <Typography>Загрузка вопросов...</Typography>
    </Container>
  );

  if (result) return (
    <Container maxWidth="sm" className="container">
      <Paper elevation={0} className="question-card" style={{ textAlign: 'center', padding: '40px' }}>
        <Typography variant="h3" style={{ fontWeight: 900, color: 'var(--primary)' }}>
          {Math.round(result.percentage)}%
        </Typography>
        <Typography variant="h5" style={{ margin: '20px 0' }}>
          Тест завершен!
        </Typography>
        <Typography variant="body1" style={{ marginBottom: '30px' }}>
          Ваш результат: <b>{result.score}</b> из {result.total_questions } правильных ответов.
        </Typography>
        <Box display="flex" flexDirection="column" gap={2}>
          <Button component={Link} to="/history" variant="contained" className="submit-btn">
            Посмотреть историю
          </Button>
          <Button component={Link} to="/" variant="outlined" style={{ borderRadius: '15px' }}>
            К списку тестов
          </Button>
        </Box>
      </Paper>
    </Container>
  );

  return (
    <>
      {/* Полоска прогресса сверху страницы */}
      <div className="progress-container">
        <div 
          className="progress-bar" 
          style={{ width: `${calculateProgress()}%`, transition: 'width 0.3s ease' }}
        ></div>
      </div>

      <Container maxWidth="md" className="container" style={{ marginTop: '20px' }}>
        <Typography variant="h4" style={{ fontWeight: 900, marginBottom: '10px' }}>
          {test.title}
        </Typography>
        <Typography variant="body1" color="textSecondary" style={{ marginBottom: '30px' }}>
          {test.description}
        </Typography>

        {error && <Alert severity="error" style={{ marginBottom: '20px', borderRadius: '12px' }}>{error}</Alert>}

        {/* Перебор списка вопросов через .map() */}
        {test.questions?.map((question, index) => (
          <Box key={question.id} className="question-card">
            <div className="question-header">
              <Typography variant="h6" component="h3" style={{ fontWeight: 700 }}>
                Вопрос {index + 1}: {question.text}
              </Typography>
            </div>

            <div className="question-content">
              <FormControl component="fieldset" style={{ width: '100%' }}>
                <RadioGroup 
                  value={answers[question.id] || ''} 
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                >
                  {question.options?.map((option) => (
                    <FormControlLabel 
                      key={option.id} 
                      value={option.id.toString()} 
                      control={<Radio />} 
                      label={option.text} 
                      className="option-label" 
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </div>
          </Box>
        ))}

        {/* Кнопка отправки теста во views.py */}
        <Box mt={4} mb={10}>
          <Button 
            className="submit-btn" 
            variant="contained" 
            onClick={handleSubmit} 
            disabled={submitting}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : 'Завершить и сохранить'}
          </Button>
        </Box>
      </Container>
    </>
  );
};

export default TestDetail;