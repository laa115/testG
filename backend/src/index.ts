import fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import session from '@fastify/session';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from './routes/auth';
import { roundRoutes } from './routes/rounds';
import { userRoutes } from './routes/users';

const prisma = new PrismaClient();
const app = fastify();

// Регистрируем плагины
app.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
});

// Настраиваем куки и сессии
app.register(cookie);
app.register(session, {
  secret: 'your-very-long-secret-key-at-least-32-characters-long-for-security-purposes-123456',
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
  }
});

// Добавляем Prisma в контекст Fastify
app.decorate('prisma', prisma);

// Регистрируем роуты
app.register(authRoutes, { prefix: '/api/auth' });
app.register(roundRoutes, { prefix: '/api/rounds' });
app.register(userRoutes, { prefix: '/api/users' });

// Добавляем хук для закрытия соединения с базой при выключении
app.addHook('onClose', async () => {
  await prisma.$disconnect();
});

// Запускаем сервер
const start = async () => {
  try {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 8080;
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`Server is running on http://localhost:${port}`);
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
};

start();
