import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeUser } from '../utils/serialize.js';
import { generateTemporaryPassword } from '../utils/password.js';
import { sendInitialPasswordEmail } from '../services/mailer.js';

const router = Router();

const departmentAssignmentSchema = z.object({
  departmentId: z.string().min(1),
  isPrimary: z.boolean()
});

function validateSinglePrimary(assignments) {
  const primaryCount = assignments.filter((item) => item.isPrimary).length;
  return primaryCount === 1;
}

async function replaceUserDepartments(userId, assignments) {
  if (!validateSinglePrimary(assignments)) {
    throw new Error('PRIMARY_DEPARTMENT_REQUIRED');
  }

  await prisma.$transaction([
    prisma.userDepartment.deleteMany({ where: { userId } }),
    prisma.userDepartment.createMany({
      data: assignments.map((item) => ({
        userId,
        departmentId: item.departmentId,
        isPrimary: item.isPrimary
      }))
    })
  ]);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      include: {
        departments: { include: { department: true } },
        leaveBalance: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const result = users.map((user) => ({
      ...serializeUser(user),
      departments: user.departments,
      leaveBalance: user.leaveBalance
    }));

    res.json({ users: result });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      name: z.string().min(1),
      role: z.enum(['ADMIN', 'USER']).optional(),
      departments: z.array(departmentAssignmentSchema).min(1),
      annualHours: z.number().nonnegative().optional(),
      compHours: z.number().nonnegative().optional(),
      monthlyAnnualAccrualHours: z.number().nonnegative().optional(),
      monthlyCompAccrualHours: z.number().nonnegative().optional()
    });

    const payload = schema.parse(req.body);
    if (!validateSinglePrimary(payload.departments)) {
      return res.status(400).json({ error: 'PRIMARY_DEPARTMENT_REQUIRED' });
    }

    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: payload.email,
          name: payload.name,
          role: payload.role || 'USER',
          passwordHash,
          mustChangePassword: true,
          isActive: true
        }
      });

      await tx.leaveBalance.create({
        data: {
          userId: user.id,
          annualHours: payload.annualHours ?? 0,
          compHours: payload.compHours ?? 0,
          monthlyAnnualAccrualHours: payload.monthlyAnnualAccrualHours ?? 0,
          monthlyCompAccrualHours: payload.monthlyCompAccrualHours ?? 0
        }
      });

      await tx.userDepartment.createMany({
        data: payload.departments.map((item) => ({
          userId: user.id,
          departmentId: item.departmentId,
          isPrimary: item.isPrimary
        }))
      });

      return user;
    });

    const emailResult = await sendInitialPasswordEmail({
      to: payload.email,
      name: payload.name,
      password: tempPassword
    });

    res.status(201).json({
      user: serializeUser(created),
      emailSent: emailResult.sent
    });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      name: z.string().min(1).optional(),
      role: z.enum(['ADMIN', 'USER']).optional(),
      isActive: z.boolean().optional(),
      departments: z.array(departmentAssignmentSchema).min(1).optional()
    });
    const payload = schema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        name: payload.name,
        role: payload.role,
        isActive: payload.isActive
      }
    });

    if (payload.departments) {
      if (!validateSinglePrimary(payload.departments)) {
        return res.status(400).json({ error: 'PRIMARY_DEPARTMENT_REQUIRED' });
      }
      await replaceUserDepartments(user.id, payload.departments);
    }

    res.json({ user: serializeUser(user) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });
    res.json({ user: serializeUser(user) });
  })
);

router.post(
  '/:id/reset-password',
  asyncHandler(async (req, res) => {
    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        passwordHash,
        mustChangePassword: true
      }
    });

    const emailResult = await sendInitialPasswordEmail({
      to: user.email,
      name: user.name,
      password: tempPassword
    });

    res.json({
      user: serializeUser(user),
      emailSent: emailResult.sent,
      temporaryPassword: tempPassword
    });
  })
);

export default router;
