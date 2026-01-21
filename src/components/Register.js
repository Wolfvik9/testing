import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Box, Alert } from '@mui/material';
import api from '../services/api';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/register/', { username, password });
      alert('Регистрация успешна!');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" style={{ marginTop: '50px' }}>
      <Paper elevation={3} style={{ padding: '30px' }}>
        <Typography variant="h4" gutterBottom align="center">Регистрация</Typography>
        <form onSubmit={handleRegister}>
          <Box mb={3}>
            <TextField fullWidth label="Придумайте логин" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </Box>
          <Box mb={3}>
            <TextField fullWidth label="Придумайте пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Box>
          {error && <Alert severity="error" style={{ marginBottom: '20px' }}>{error}</Alert>}
          <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={loading}>
            {loading ? 'Загрузка...' : 'Зарегистрироваться'}
          </Button>
        </form>
        <Box mt={2} textAlign="center">
          <Typography variant="body2">
            Уже есть аккаунт?{' '}
            <Button onClick={() => navigate('/login')} style={{ textTransform: 'none', fontWeight: 'bold' }}>
              Войти
            </Button>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;