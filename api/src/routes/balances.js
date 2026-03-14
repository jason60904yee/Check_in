import { Router } from 'express';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const balance = await prisma.leaveBalance.findUnique({
      where: { userId: req.currentUser.id }
    });
    res.json({ balance });
  })
);

router.get(
  '/:userId',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const balance = await prisma.leaveBalance.findUnique({
      where: { userId: req.params.userId }
    });
    res.json({ balance });
  })
);

router.put(
  '/:userId',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const schema = z.object({
      annualHours: z.number().nonnegative().optional(),
      compHours: z.number().nonnegative().optional(),
      monthlyAnnualAccrualHours: z.number().nonnegative().optional(),
      monthlyCompAccrualHours: z.number().nonnegative().optional()
    });
    const payload = schema.parse(req.body);

    const balance = await prisma.leaveBalance.upsert({
      where: { userId: req.params.userId },
      update: payload,
      create: {
        userId: req.params.userId,
        annualHours: payload.annualHours ?? 0,
        compHours: payload.compHours ?? 0,
        monthlyAnnualAccrualHours: payload.monthlyAnnualAccrualHours ?? 0,
        monthlyCompAccrualHours: payload.monthlyCompAccrualHours ?? 0
      }
    });

    res.json({ balance });
  })
);

export default router;
