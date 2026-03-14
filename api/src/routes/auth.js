import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import prisma from '../prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeUser } from '../utils/serialize.js';
import { PASSWORD_POLICY, isPasswordValid } from '../utils/password.js';

const router = Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(1)
    });
    const { email, password } = schema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    }

    req.session.userId = user.id;

    return res.json({
      user: serializeUser(user),
      requiresPasswordChange: user.mustChangePassword
    });
  })
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    req.session.destroy(() => {});
    res.json({ ok: true });
  })
);

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    if (!req.session?.userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED' });
    }
    const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
    if (!user) {
      return res.status(401).json({ error: 'UNAUTHORIZED' });
    }
    return res.json({ user: serializeUser(user) });
  })
);

router.post(
  '/change-password',
  asyncHandler(async (req, res) => {
    if (!req.session?.userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED' });
    }

    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().refine(isPasswordValid, {
        message: 'PASSWORD_POLICY'
      }),
      confirmNewPassword: z.string().min(1)
    });
    const { currentPassword, newPassword, confirmNewPassword } = schema.parse(req.body);

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'PASSWORD_MISMATCH' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
    if (!user) {
      return res.status(401).json({ error: 'UNAUTHORIZED' });
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return res.status(400).json({ error: 'INVALID_PASSWORD', policy: PASSWORD_POLICY });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false
      }
    });

    return res.json({ user: serializeUser(updated) });
  })
);

export default router;
