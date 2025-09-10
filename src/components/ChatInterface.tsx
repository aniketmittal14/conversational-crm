import React, { useState, useEffect, useRef } from 'react';
import { Container, Paper, Typography, TextField, Button, Box, Avatar, IconButton } from '@mui/material';
import { useAtom } from 'jotai';
import { userAtom } from '../state/authAtom';
import io, { Socket } from 'socket.io-client';
import { Brightness4, Brightness7 } from '@mui/icons-material';

interface Message {
  id: string;
  text: string;
  sender: string;
  role: 'user' | 'admin';
  timestamp: string;
}

const ChatInterface: React.FC = () => {
  const [user] = useAtom(userAtom);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Socket.IO setup
  useEffect(() => {
    console.log('[DEBUG] Initializing Socket.IO connection');
    const socketIo = io('http://10.10.2.111:3001', {
      reconnection: true,
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    setSocket(socketIo);

    socketIo.on('connect', () => {
      console.log('[DEBUG] Connected to Socket.IO server, ID:', socketIo.id);
      setConnectionStatus('Connected');
    });

    socketIo.on('connection_success', (data) => {
      console.log('[DEBUG] Connection success:', data);
      setConnectionStatus('Connected: ' + data.message);
    });

    socketIo.on('chat message', (msg: Message) => {
      console.log('[DEBUG] Received message:', JSON.stringify(msg, null, 2));
      setMessages((prev) => [...prev, msg]);
    });

    socketIo.on('typing', (data: { email: string }) => {
      console.log('[DEBUG] Typing received:', data.email);
      setTypingUser(data.email);
      setTimeout(() => setTypingUser(null), 3000);
    });

    socketIo.on('connect_error', (err) => {
      console.error('[ERROR] Socket.IO connection error:', err.message);
      setConnectionStatus('Failed to connect: ' + err.message);
    });

    socketIo.on('error', (err) => {
      console.error('[ERROR] Socket error:', err.message);
      setConnectionStatus('Error: ' + err.message);
    });

    return () => {
      console.log('[DEBUG] Disconnecting Socket.IO');
      socketIo.disconnect();
    };
  }, []);

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ py: 2 }}>
        <Typography>Please log in to access the chat.</Typography>
      </Container>
    );
  }

  const handleSend = () => {
    console.log('[DEBUG] Send button clicked, input:', input);
    if (input.trim() && socket && user) {
      const newMessage: Message = {
        id: `${Date.now()}`,
        text: input,
        sender: user.email,
        role: user.role,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      console.log('[DEBUG] Emitting message:', JSON.stringify(newMessage, null, 2));
      socket.emit('chat message', newMessage);
      setInput('');
    } else {
      console.error('[ERROR] Send failed:', { input, socket: !!socket, user: !!user });
      setConnectionStatus('Send failed: Check connection or input');
    }
  };

  const handleTyping = () => {
    if (socket && user) {
      console.log('[DEBUG] Emitting typing:', user.email);
      socket.emit('typing', { email: user.email });
    }
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  const getInitials = (email: string) => {
    return email.split('@')[0].slice(0, 2).toUpperCase();
  };

  return (
    <Container
      maxWidth="md"
      sx={{
        py: 2,
        background: isDarkTheme
          ? 'linear-gradient(180deg, #121212 0%, #1e1e1e 100%)'
          : 'linear-gradient(180deg, #e0e7ff 0%, #c7d2fe 100%)',
        minHeight: '100vh',
        transition: 'background 0.3s',
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backdropFilter: 'blur(10px)',
          background: isDarkTheme ? 'rgba(18, 18, 18, 0.7)' : 'rgba(255, 255, 255, 0.7)',
          p: 2,
          borderRadius: '12px',
          mb: 2,
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography
            variant="h4"
            sx={{
              fontWeight: 'bold',
              color: isDarkTheme ? '#fff' : '#1e40af',
              letterSpacing: '1px',
            }}
          >
            Conversational CRM {user.role === 'admin' ? '(Admin)' : ''}
          </Typography>
          <IconButton onClick={toggleTheme} sx={{ color: isDarkTheme ? '#fff' : '#1e40af' }}>
            {isDarkTheme ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
        </Box>
        <Typography variant="caption" color={isDarkTheme ? 'text.secondary' : 'textSecondary'}>
          {connectionStatus}
        </Typography>
      </Box>
      <Paper
        sx={{
          padding: 2,
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column',
          background: isDarkTheme
            ? 'rgba(44, 44, 44, 0.8)'
            : 'rgba(255, 255, 255, 0.8)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          borderRadius: '16px',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <Box
          sx={{
            flex: 1,
            maxHeight: '500px',
            overflowY: 'auto',
            mb: 2,
            p: 2,
            borderRadius: '12px',
            background: isDarkTheme ? '#333' : '#fff',
            border: isDarkTheme ? '1px solid #555' : '1px solid #ddd',
          }}
        >
          {messages.length === 0 && (
            <Typography
              color={isDarkTheme ? 'text.secondary' : 'textSecondary'}
              sx={{ textAlign: 'center', mt: 4, fontStyle: 'italic' }}
            >
              Start the conversation...
            </Typography>
          )}
          {messages.map((msg) => (
            <Box
              key={msg.id}
              sx={{
                display: 'flex',
                justifyContent: msg.sender === user.email ? 'flex-end' : 'flex-start',
                mb: 2,
                animation: 'fadeIn 0.5s ease-in',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'translateY(20px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <Box display="flex" alignItems="flex-end" gap={1}>
                {msg.sender !== user.email && (
                  <Avatar
                    sx={{
                      bgcolor: msg.role === 'admin' ? '#b91c1c' : '#1e40af',
                      width: 36,
                      height: 36,
                      fontSize: '1rem',
                      transition: 'transform 0.2s',
                      '&:hover': { transform: 'scale(1.1)' },
                    }}
                  >
                    {getInitials(msg.sender)}
                  </Avatar>
                )}
                <Box
                  sx={{
                    maxWidth: '70%',
                    padding: '12px 16px',
                    borderRadius: '18px',
                    background:
                      msg.sender === user.email
                        ? 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)'
                        : isDarkTheme
                        ? '#4b5563'
                        : '#e5e7eb',
                    color: msg.sender === user.email ? '#fff' : isDarkTheme ? '#fff' : '#000',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ opacity: 0.7, display: 'block', mb: 0.5 }}
                  >
                    {msg.sender} {msg.role === 'admin' ? '(Admin)' : ''} • {msg.timestamp}
                  </Typography>
                  <Typography>{msg.text}</Typography>
                </Box>
                {msg.sender === user.email && (
                  <Avatar
                    sx={{
                      bgcolor: msg.role === 'admin' ? '#b91c1c' : '#1e40af',
                      width: 36,
                      height: 36,
                      fontSize: '1rem',
                      transition: 'transform 0.2s',
                      '&:hover': { transform: 'scale(1.1)' },
                    }}
                  >
                    {getInitials(msg.sender)}
                  </Avatar>
                )}
              </Box>
            </Box>
          ))}
          <div ref={messagesEndRef} />
        </Box>
        {typingUser && typingUser !== user.email && (
          <Typography
            color={isDarkTheme ? 'text.secondary' : 'textSecondary'}
            sx={{ mb: 1, fontStyle: 'italic' }}
          >
            {typingUser} is typing...
          </Typography>
        )}
        {user.role === 'admin' && (
          <Typography color="secondary" gutterBottom>
            Admin: Manage users
          </Typography>
        )}
        <Box display="flex" gap={1}>
          <TextField
            label="Type a message"
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            onInput={handleTyping}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                background: isDarkTheme ? '#444' : '#fff',
                color: isDarkTheme ? '#fff' : '#000',
                '& fieldset': {
                  borderColor: isDarkTheme ? '#666' : '#ccc',
                },
                transition: 'all 0.2s',
                '&:hover fieldset': {
                  borderColor: isDarkTheme ? '#888' : '#1e40af',
                },
              },
            }}
          />
          <Button
            variant="contained"
            onClick={handleSend}
            sx={{
              borderRadius: '24px',
              textTransform: 'none',
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              padding: '10px 20px',
              animation: 'pulse 2s infinite',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.05)' },
                '100%': { transform: 'scale(1)' },
              },
              '&:hover': {
                background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.2s',
            }}
          >
            Send
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ChatInterface;
