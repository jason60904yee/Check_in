import prisma from '../prisma.js';

export async function attachUser(req, res, next) {
  const userId = req.session?.userId;
  if (!userId) {
    return next();
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) {
    req.session.destroy(() => {});
    return next();
  }

  req.currentUser = user;
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.currentUser) {
    return res.status(401).json({ error: 'UNAUTHORIZED' });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.currentUser || req.currentUser.role !== 'ADMIN') {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  return next();
}

export function requirePasswordChangeCleared(req, res, next) {
  if (req.currentUser?.mustChangePassword) {
    return res.status(403).json({ error: 'PASSWORD_CHANGE_REQUIRED' });
  }
  return next();
}
