import { FastifyPluginAsync } from 'fastify';
import { createHash } from 'crypto';

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Хеширование пароля
  const hashPassword = (password: string) => {
    return createHash('sha256').update(password).digest('hex');
  };

  // Определение роли пользователя
  const getUserRole = (username: string) => {
    if (username.toLowerCase() === 'admin') return 'ADMIN';
    if (username.toLowerCase() === 'никита') return 'NIKITA';
    return 'SURVIVOR';
  };

  // Логин/Регистрация
  fastify.post<{ Body: { username: string; password: string } }>('/login', async (request, reply) => {
    const { username, password } = request.body;
    const hashedPassword = hashPassword(password);

    // Ищем пользователя
    let user = await fastify.prisma.user.findUnique({
      where: { username }
    });

    // Если пользователь не найден - создаем нового
    if (!user) {
      user = await fastify.prisma.user.create({
        data: {
          username,
          password: hashedPassword,
          role: getUserRole(username)
        }
      });
    } else {
      // Проверяем пароль
      if (user.password !== hashedPassword) {
        return reply.status(401).send({ error: 'Неверный пароль' });
      }
    }

    // Сохраняем пользователя в сессии
    request.session.user = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    return { user: request.session.user };
  });

  // Выход
  fastify.post('/logout', async (request, reply) => {
    request.session.destroy();
    return { success: true };
  });

  // Проверка авторизации
  fastify.get('/me', async (request) => {
    return { user: request.session.user };
  });
};
