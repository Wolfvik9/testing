import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'; // Подключение инструментов для маршрутизации (создания страниц)
import { ThemeProvider, createTheme } from '@mui/material/styles'; // Инструменты для создания и применения единого визуального стиля (темы)
import CssBaseline from '@mui/material/CssBaseline'; // Сброс стандартных стилей браузера для одинакового отображения везде
import TestList from './components/TestList'; // Импорт страницы со списком тестов
import TestDetail from './components/TestDetail'; // Импорт страницы прохождения теста
import Login from './components/Login'; // Импорт страницы входа
import History from './components/History'; // Импорт страницы истории результатов
import Register from './components/Register';
import './App.css'; // Подключение общих CSS-стилей

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    // Обертка для применения созданной темы ко всему приложению
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Автоматическая коррекция базовых стилей */}
      <Router>
        <Routes>
          {/* Если адрес пустой "/" — показываем список тестов */}
          <Route path="/" element={<TestList />} />
          {/* Если адрес "/test/цифра" — показываем детали конкретного теста */}
          <Route path="/test/:id" element={<TestDetail />} />
          {/* Если адрес "/login" — показываем страницу входа */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          {/* Если адрес "/history" — показываем страницу истории результатов */}
          <Route path="/history" element={<History />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
