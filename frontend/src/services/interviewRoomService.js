import { io } from 'socket.io-client';
import { apiClient, getStoredToken } from './apiClient.js';

const resolveSocketUrl = () => {
  const configured = import.meta.env.VITE_SOCKET_URL?.trim();
  if (import.meta.env.PROD && (!configured || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configured))) {
    return window.location.origin;
  }
  return configured || 'http://localhost:5000';
};

export const interviewRoomService = {
  create: (payload) => apiClient.post('/interview-room/create', payload).then(({ data }) => data),
  join: (payload) => apiClient.post('/interview-room/join', payload).then(({ data }) => data),
  schedule: (payload) => apiClient.post('/interview-room/schedule', payload).then(({ data }) => data),
  history: () => apiClient.get('/interview-room/history').then(({ data }) => data),
  socket: () => io(resolveSocketUrl(), { auth: { token: getStoredToken() }, reconnection: true }),
};
