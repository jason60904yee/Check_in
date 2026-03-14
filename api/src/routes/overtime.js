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
      const requests = await prisma.overtimeRequest.findMany({
        where: { userId: { in: userIds }, status: 'PENDING' },
        orderBy: { createdAt: 'desc' }
      });
      return res.json({ requests });
    }

    const requests = await prisma.overtimeRequest.findMany({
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
      startAt: z.string(),
      endAt: z.string(),
      reason: z.string().min(1),
      delegateUserId: z.string().optional()
    });
    const payload = schema.parse(req.body);

    const startAt = parseIso(payload.startAt);
    const endAt = parseIso(payload.endAt);
    if (!startAt.isValid || !endAt.isValid || endAt <= startAt) {
      return res.status(400).json({ error: 'INVALID_TIME_RANGE' });
    }

    const hours = Math.round(endAt.diff(startAt, 'minutes').minutes / 60 * 100) / 100;

    const primaryDept = await getPrimaryDepartmentForUser(req.currentUser.id);
    if (!primaryDept?.department?.managerUserId) {
      return res.status(400).json({ error: 'NO_PRIMARY_MANAGER' });
    }

    const request = await prisma.overtimeRequest.create({
      data: {
        userId: req.currentUser.id,
        startAt: startAt.toJSDate(),
        endAt: endAt.toJSDate(),
        hours,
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
      reason: z.string().min(1).optional(),
      delegateUserId: z.string().optional()
    });
    const payload = schema.parse(req.body);

    const existing = await prisma.overtimeRequest.findUnique({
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

    const hours = startAt && endAt
      ? Math.round(endAt.diff(startAt, 'minutes').minutes / 60 * 100) / 100
      : existing.hours;

    const updated = await prisma.overtimeRequest.update({
      where: { id: existing.id },
      data: {
        startAt: startAt ? startAt.toJSDate() : undefined,
        endAt: endAt ? endAt.toJSDate() : undefined,
        hours,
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
    const request = await prisma.overtimeRequest.findUnique({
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

    const updated = await prisma.overtimeRequest.update({
      where: { id: request.id },
      data: {
        status: 'APPROVED',
        approvedById: req.currentUser.id,
        approvedAt: new Date()
      }
    });

    res.json({ request: updated });
  })
);

router.post(
  '/:id/reject',
  asyncHandler(async (req, res) => {
    const request = await prisma.overtimeRequest.findUnique({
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

    const updated = await prisma.overtimeRequest.update({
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
