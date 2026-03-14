import { Router } from 'express';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseIso } from '../utils/time.js';

const router = Router();

async function getPrimaryDepartmentForUser(userId) {
  return prisma.userDepartment.findFirst({
    where: { userId, isPrimary: true },
    include: { department: true }
  });
}

async function getManagedUserIds(managerId) {
  const memberships = await prisma.userDepartment.findMany({
    where: {
      isPrimary: true,
      department: { managerUserId: managerId }
    }
  });
  return memberships.map((item) => item.userId);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const schema = z.object({ scope: z.string().optional() });
    const { scope } = schema.parse(req.query);

    if (scope === 'managed') {
      const userIds = await getManagedUserIds(req.currentUser.id);
      const requests = await prisma.leaveRequest.findMany({
        where: { userId: { in: userIds }, status: 'PENDING' },
        orderBy: { createdAt: 'desc' }
      });
      return res.json({ requests });
    }

    const requests = await prisma.leaveRequest.findMany({
      where: { userId: req.currentUser.id },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ requests });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      type: z.enum(['ANNUAL', 'COMP']),
      startAt: z.string(),
      endAt: z.string(),
      hours: z.number().positive(),
      reason: z.string().min(1),
      delegateUserId: z.string().optional()
    });
    const payload = schema.parse(req.body);

    const startAt = parseIso(payload.startAt);
    const endAt = parseIso(payload.endAt);
    if (!startAt.isValid || !endAt.isValid || endAt <= startAt) {
      return res.status(400).json({ error: 'INVALID_TIME_RANGE' });
    }

    const primaryDept = await getPrimaryDepartmentForUser(req.currentUser.id);
    if (!primaryDept?.department?.managerUserId) {
      return res.status(400).json({ error: 'NO_PRIMARY_MANAGER' });
    }

    const balance = await prisma.leaveBalance.findUnique({
      where: { userId: req.currentUser.id }
    });

    const annualHours = balance?.annualHours ?? 0;
    const compHours = balance?.compHours ?? 0;

    if (payload.type === 'ANNUAL' && annualHours < payload.hours) {
      return res.status(400).json({ error: 'INSUFFICIENT_BALANCE' });
    }

    if (payload.type === 'COMP' && compHours < payload.hours) {
      return res.status(400).json({ error: 'INSUFFICIENT_BALANCE' });
    }

    const request = await prisma.leaveRequest.create({
      data: {
        userId: req.currentUser.id,
        type: payload.type,
        startAt: startAt.toJSDate(),
        endAt: endAt.toJSDate(),
        hours: payload.hours,
        reason: payload.reason,
        delegateUserId: payload.delegateUserId
      }
    });

    res.status(201).json({ request });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      startAt: z.string().optional(),
      endAt: z.string().optional(),
      hours: z.number().positive().optional(),
      reason: z.string().min(1).optional(),
      delegateUserId: z.string().optional()
    });
    const payload = schema.parse(req.body);

    const existing = await prisma.leaveRequest.findUnique({
      where: { id: req.params.id }
    });

    if (!existing || existing.userId !== req.currentUser.id) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    if (existing.status !== 'PENDING') {
      return res.status(400).json({ error: 'INVALID_STATUS' });
    }

    const startAt = payload.startAt ? parseIso(payload.startAt) : null;
    const endAt = payload.endAt ? parseIso(payload.endAt) : null;
    if (startAt && endAt && endAt <= startAt) {
      return res.status(400).json({ error: 'INVALID_TIME_RANGE' });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id: existing.id },
      data: {
        startAt: startAt ? startAt.toJSDate() : undefined,
        endAt: endAt ? endAt.toJSDate() : undefined,
        hours: payload.hours,
        reason: payload.reason,
        delegateUserId: payload.delegateUserId
      }
    });

    res.json({ request: updated });
  })
);

router.post(
  '/:id/approve',
  asyncHandler(async (req, res) => {
    const request = await prisma.leaveRequest.findUnique({
      where: { id: req.params.id }
    });

    if (!request) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: 'INVALID_STATUS' });
    }

    const primaryDept = await getPrimaryDepartmentForUser(request.userId);
    if (!primaryDept?.department || primaryDept.department.managerUserId !== req.currentUser.id) {
      return res.status(403).json({ error: 'NOT_APPROVER' });
    }

    const balance = await prisma.leaveBalance.findUnique({ where: { userId: request.userId } });
    if (!balance) {
      return res.status(400).json({ error: 'NO_BALANCE' });
    }
    if (request.type === 'ANNUAL' && balance.annualHours < request.hours) {
      return res.status(400).json({ error: 'INSUFFICIENT_BALANCE' });
    }
    if (request.type === 'COMP' && balance.compHours < request.hours) {
      return res.status(400).json({ error: 'INSUFFICIENT_BALANCE' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: {
          annualHours: request.type === 'ANNUAL' ? balance.annualHours - request.hours : balance.annualHours,
          compHours: request.type === 'COMP' ? balance.compHours - request.hours : balance.compHours
        }
      });

      return tx.leaveRequest.update({
        where: { id: request.id },
        data: {
          status: 'APPROVED',
          approvedById: req.currentUser.id,
          approvedAt: new Date()
        }
      });
    });

    res.json({ request: updated });
  })
);

router.post(
  '/:id/reject',
  asyncHandler(async (req, res) => {
    const request = await prisma.leaveRequest.findUnique({
      where: { id: req.params.id }
    });

    if (!request) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: 'INVALID_STATUS' });
    }

    const primaryDept = await getPrimaryDepartmentForUser(request.userId);
    if (!primaryDept?.department || primaryDept.department.managerUserId !== req.currentUser.id) {
      return res.status(403).json({ error: 'NOT_APPROVER' });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id: request.id },
      data: {
        status: 'REJECTED',
        approvedById: req.currentUser.id,
        approvedAt: new Date()
      }
    });

    res.json({ request: updated });
  })
);

export default router;
