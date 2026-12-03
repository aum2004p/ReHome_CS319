import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { DonationStatus, MatchStatus, RequestStatus } from '@prisma/client';

export async function getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [
      totalDonations,
      availableDonations,
      deliveredDonations,
      totalRequests,
      openRequests,
      fulfilledRequests,
      totalMatches,
      pendingMatches,
      approvedMatches,
      deliveredMatches,
      totalOrganizations,
      verifiedOrganizations,
      totalUsers,
      donationsByCategory,
      requestsByCategory,
      recentDonations,
      recentRequests,
    ] = await Promise.all([
      prisma.donation.count(),
      prisma.donation.count({ where: { status: DonationStatus.AVAILABLE } }),
      prisma.donation.count({ where: { status: DonationStatus.DELIVERED } }),
      prisma.request.count(),
      prisma.request.count({ where: { status: RequestStatus.OPEN } }),
      prisma.request.count({ where: { status: RequestStatus.FULFILLED } }),
      prisma.match.count(),
      prisma.match.count({ where: { status: MatchStatus.PENDING } }),
      prisma.match.count({ where: { status: MatchStatus.APPROVED } }),
      prisma.match.count({ where: { status: MatchStatus.DELIVERED } }),
      prisma.organization.count(),
      prisma.organization.count({ where: { verified: true } }),
      prisma.user.count(),
      prisma.donation.groupBy({ by: ['category'], _count: { category: true }, orderBy: { _count: { category: 'desc' } } }),
      prisma.request.groupBy({ by: ['category'], _count: { category: true }, orderBy: { _count: { category: 'desc' } } }),
      prisma.donation.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }),
      prisma.request.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { organization: { select: { name: true } } } }),
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalDonations,
          availableDonations,
          deliveredDonations,
          totalRequests,
          openRequests,
          fulfilledRequests,
          totalMatches,
          pendingMatches,
          approvedMatches,
          deliveredMatches,
          totalOrganizations,
          verifiedOrganizations,
          totalUsers,
        },
        charts: {
          donationsByCategory: donationsByCategory.map((d) => ({ category: d.category, count: d._count.category })),
          requestsByCategory: requestsByCategory.map((r) => ({ category: r.category, count: r._count.category })),
        },
        recent: {
          donations: recentDonations,
          requests: recentRequests,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}
