import { FastifyPluginAsync } from 'fastify';

export const roundRoutes: FastifyPluginAsync = async (fastify) => {
  // Получение списка раундов
  fastify.get('/', async () => {
    return fastify.prisma.round.findMany({
      orderBy: { startTime: 'desc' }
    });
  });

  // Создание нового раунда (только для админа)
  fastify.post('/', async (request, reply) => {
    const user = request.session.user;
    if (!user || user.role !== 'ADMIN') {
      return reply.status(403).send({ error: 'Только администратор может создавать раунды' });
    }

    const cooldownDuration = parseInt(process.env.COOLDOWN_DURATION || '30');
    const roundDuration = parseInt(process.env.ROUND_DURATION || '60');

    const now = new Date();
    const startTime = new Date(now.getTime() + (cooldownDuration * 1000));
    const endTime = new Date(startTime.getTime() + (roundDuration * 1000));

    console.log('Creating round:', {
      now: now.toISOString(),
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      cooldownDuration,
      roundDuration
    });

    const round = await fastify.prisma.round.create({
      data: {
        startTime,
        endTime,
        status: 'COOLDOWN',
        totalScore: 0
      }
    });

    return round;
  });

  // Получение информации о раунде
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.session.user;

    if (!user) {
      return reply.status(401).send({ error: 'Необходима авторизация' });
    }

    let round = await fastify.prisma.round.findUnique({
      where: { id },
      include: {
        scores: {
          include: {
            user: {
              select: {
                username: true
              }
            }
          },
          orderBy: {
            points: 'desc'
          }
        }
      }
    });

    if (round) {
      const now = new Date();
      let newStatus = round.status;

      console.log('Checking round status:', {
        now: now.toISOString(),
        startTime: round.startTime.toISOString(),
        endTime: round.endTime.toISOString(),
        currentStatus: round.status
      });

      if (now >= round.endTime) {
        newStatus = 'FINISHED';
      } else if (now >= round.startTime) {
        newStatus = 'ACTIVE';
      } else {
        newStatus = 'COOLDOWN';
      }

      if (newStatus !== round.status) {
        round = await fastify.prisma.round.update({
          where: { id },
          data: { status: newStatus },
          include: {
            scores: {
              include: {
                user: {
                  select: {
                    username: true
                  }
                }
              },
              orderBy: {
                points: 'desc'
              }
            }
          }
        });
      }
    }

    if (!round) {
      return reply.status(404).send({ error: 'Раунд не найден' });
    }

    // Находим счет текущего пользователя
    const userScore = round.scores.find(score => score.userId === user.id);

    return {
      ...round,
      userScore: userScore || null,
      winner: round.status === 'FINISHED' ? round.scores[0] : null
    };
  });

  // Тап по гусю
  fastify.post('/:id/tap', async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.session.user;

    if (!user) {
      return reply.status(401).send({ error: 'Необходима авторизация' });
    }

    const round = await fastify.prisma.round.findUnique({
      where: { id }
    });

    if (!round) {
      return reply.status(404).send({ error: 'Раунд не найден' });
    }

    const now = new Date();
    if (now < round.startTime || now > round.endTime) {
      return reply.status(400).send({ error: 'Раунд не активен' });
    }

    // Начинаем транзакцию для атомарного обновления
    return fastify.prisma.$transaction(async (tx) => {
      // Получаем или создаем счет пользователя
      let score = await tx.score.findUnique({
        where: {
          userId_roundId: {
            userId: user.id,
            roundId: id
          }
        }
      });

      if (!score) {
        score = await tx.score.create({
          data: {
            userId: user.id,
            roundId: id,
            taps: 0,
            points: 0
          }
        });
      }

      // Для Никиты очки не начисляются
      if (user.role === 'NIKITA') {
        return score;
      }

      // Обновляем счет
      const newTaps = score.taps + 1;
      const bonusPoints = newTaps % 11 === 0 ? 10 : 0;
      const newPoints = score.points + 1 + bonusPoints;

      score = await tx.score.update({
        where: { id: score.id },
        data: {
          taps: newTaps,
          points: newPoints
        }
      });

      // Обновляем общий счет раунда
      await tx.round.update({
        where: { id },
        data: {
          totalScore: {
            increment: 1 + bonusPoints
          }
        }
      });

      return score;
    });
  });
};
