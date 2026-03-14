import { Router } from 'express';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { nowTz, workDateString } from '../utils/time.js';

const router = Router();

router.post(
  '/clock-in',
  asyncHandler(async (req, res) => {
    const workDate = workDateString();
    const existing = await prisma.attendanceRecord.findUnique({
      where: { userId_workDate: { userId: req.currentUser.id, workDate } }
    });

    if (existing) {
      return res.status(409).json({ error: 'ALREADY_CLOCKED_IN' });
    }

    const record = await prisma.attendanceRecord.create({
      data: {
        userId: req.currentUser.id,
        workDate,
        clockInAt: nowTz().toJSDate()
      }
    });

    res.status(201).json({ record });
  })
);

router.post(
  '/clock-out',
  asyncHandler(async (req, res) => {
    const workDate = workDateString();
    const existing = await prisma.attendanceRecord.findUnique({
      where: { userId_workDate: { userId: req.currentUser.id, workDate } }
    });

    if (!existing) {
      return res.status(400).json({ error: 'NO_CLOCK_IN' });
    }

    if (existing.clockOutAt) {
      return res.status(409).json({ error: 'ALREADY_CLOCKED_OUT' });
    }

    const record = await prisma.attendanceRecord.update({
      where: { id: existing.id },
      data: { clockOutAt: nowTz().toJSDate() }
    });

    res.json({ record });
  })
);

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional()
    });
    const query = schema.parse(req.query);

    const where = {
      userId: req.currentUser.id
    };

    if (query.startDate || query.endDate) {
      where.workDate = {};
      if (query.startDate) {
        where.workDate.gte = query.startDate;
      }
      if (query.endDate) {
        where.workDate.lte = query.endDate;
      }
    }

    const records = await prisma.attendanceRecord.findMany({
      where,
      orderBy: { workDate: 'desc' }
    });

    res.json({ records });
  })
);

export default router;
