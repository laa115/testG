import { FastifyPluginAsync } from 'fastify';

export const userRoutes: FastifyPluginAsync = async (fastify) => {
  // Получение списка пользователей (только для админа)
  fastify.get('/', async (request, reply) => {
    const user = request.session.user;
    if (!user || user.role !== 'ADMIN') {
      return reply.status(403).send({ error: 'Доступ запрещен' });
    }

    return fastify.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true
      }
    });
  });

  // Получение статистики пользователя
  fastify.get('/:id/stats', async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.session.user;

    if (!user) {
      return reply.status(401).send({ error: 'Необходима авторизация' });
    }

    // Пользователь может смотреть только свою статистику или админ может смотреть любую
    if (user.id !== id && user.role !== 'ADMIN') {
      return reply.status(403).send({ error: 'Доступ запрещен' });
    }

    const stats = await fastify.prisma.score.findMany({
      where: { userId: id },
      include: {
        round: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return stats;
  });
};
