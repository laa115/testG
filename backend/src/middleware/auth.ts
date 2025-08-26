import { FastifyReply, FastifyRequest } from 'fastify';

export const requireAuth = async (request: FastifyRequest, reply: FastifyReply) => {
  if (!request.session.user) {
    reply.status(401).send({ error: 'Необходима авторизация' });
  }
};

export const requireAdmin = async (request: FastifyRequest, reply: FastifyReply) => {
  if (!request.session.user || request.session.user.role !== 'ADMIN') {
    reply.status(403).send({ error: 'Доступ запрещен' });
  }
};
