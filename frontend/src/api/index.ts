import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  withCredentials: true,
});

export interface LoginData {
  username: string;
  password: string;
}

export interface Round {
  id: string;
  startTime: Date;
  endTime: Date;
  status: 'COOLDOWN' | 'ACTIVE' | 'FINISHED';
  totalScore: number;
}

export interface Score {
  id: string;
  taps: number;
  points: number;
  user: {
    username: string;
  };
}

export interface RoundDetails extends Round {
  scores: Score[];
  userScore: Score | null;
  winner: Score | null;
}

export const authApi = {
  login: (data: LoginData) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const roundsApi = {
  list: () => api.get<Round[]>('/rounds'),
  get: (id: string) => api.get<RoundDetails>(`/rounds/${id}`),
  create: () => api.post<Round>('/rounds'),
  tap: (id: string) => api.post<Score>(`/rounds/${id}/tap`),
};

export default api;
