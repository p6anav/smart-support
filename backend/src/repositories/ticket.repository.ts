import { Prisma } from '@prisma/client';
import { db } from '../config/db.js';
export const ticketInclude = {activities: {orderBy: {createdAt: 'asc' as const}}};
export const ticketRepository = {
  all: () => db.ticket.findMany({include: ticketInclude, orderBy: {createdAt: 'desc'}}),
  find: (id: string) => db.ticket.findUnique({where: {id}, include: ticketInclude}),
  users: () => db.user.findMany({orderBy: {name: 'asc'}}),
  user: (id: string) => db.user.findUnique({where: {id}}),
  transaction: <T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) => db.$transaction(fn),
};
