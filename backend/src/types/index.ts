import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export interface AuthUser {
  id: string;
  username: string;
  role: 'ADMIN' | 'SURVIVOR' | 'NIKITA';
}

declare module '@fastify/session' {
  interface SessionData {
    user: AuthUser;
  }
}
