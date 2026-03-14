import { Router } from 'express';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const departments = await prisma.department.findMany({
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: true
      },
      orderBy: { name: 'asc' }
    });
    res.json({ departments });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      name: z.string().min(1),
      managerUserId: z.string().min(1)
    });
    const payload = schema.parse(req.body);

    const department = await prisma.department.create({
      data: {
        name: payload.name,
        managerUserId: payload.managerUserId
      }
    });

    res.status(201).json({ department });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      name: z.string().min(1).optional(),
      managerUserId: z.string().min(1).optional()
    });
    const payload = schema.parse(req.body);

    const department = await prisma.department.update({
      where: { id: req.params.id },
      data: {
        name: payload.name,
        managerUserId: payload.managerUserId
      }
    });

    res.json({ department });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const count = await prisma.userDepartment.count({
      where: { departmentId: req.params.id }
    });
    if (count > 0) {
      return res.status(400).json({ error: 'DEPARTMENT_HAS_MEMBERS' });
    }

    await prisma.department.delete({ where: { id: req.params.id } });
    return res.json({ ok: true });
  })
);

export default router;
