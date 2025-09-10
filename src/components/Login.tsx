import React, { useState } from 'react';
import { TextField, Button, Container, Typography } from '@mui/material';
import { useAtom } from 'jotai';
import { userAtom, User } from '../state/authAtom';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [, setUser] = useAtom(userAtom);
  const navigate = useNavigate();

  const handleLogin = () => {
    if (email && password) {
      const mockUser: User = {
        id: 'user1',
        email,
        role: email.includes('admin') ? 'admin' : 'user',
      };
      setUser(mockUser);
      navigate('/chat');
    } else {
      alert('Please enter email and password');
    }
  };

  return (
    <Container maxWidth="sm">
      <Typography variant="h4" gutterBottom>Login</Typography>
      <TextField
        label="Email"
        fullWidth
        margin="normal"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        label="Password"
        type="password"
        fullWidth
        margin="normal"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button variant="contained" color="primary" onClick={handleLogin}>
        Login
      </Button>
    </Container>
  );
};

export default Login;
