import { monthString } from '../utils/time.js';

export async function applyMonthlyAccrual(prisma, nowDateTime) {
  const currentMonth = monthString(nowDateTime);
  const balances = await prisma.leaveBalance.findMany();

  for (const balance of balances) {
    if (balance.lastAccruedMonth === currentMonth) {
      continue;
    }

    await prisma.leaveBalance.update({
      where: { id: balance.id },
      data: {
        annualHours: balance.annualHours + balance.monthlyAnnualAccrualHours,
        compHours: balance.compHours + balance.monthlyCompAccrualHours,
        lastAccruedMonth: currentMonth
      }
    });
  }
}
