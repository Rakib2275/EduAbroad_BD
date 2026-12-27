import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import studentRoutes from '../modules/student/student.routes';
import agencyRoutes from '../modules/agency/agency.routes';
import countryRoutes from '../modules/country/country.routes';
import universityRoutes from '../modules/university/university.routes';
import programRoutes from '../modules/program/program.routes';
import applicationRoutes from '../modules/application/application.routes';
import reviewRoutes, { agencyReviewsRouter } from '../modules/review/review.routes';
import visaStatisticsRoutes from '../modules/visa-statistics/visa-statistics.routes';
import aiRoutes from '../modules/ai/ai.routes';
import adminRoutes from '../modules/admin/admin.routes';
import notificationRoutes from '../modules/notification/notification.routes';
import paymentRoutes from '../modules/payment/payment.routes';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'EduAbroad BD API v1 running',
  });
});

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'EduAbroad BD API is healthy',
    data: { timestamp: new Date().toISOString() },
  });
});

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/agencies/:agencyId/reviews', agencyReviewsRouter);
router.use('/agencies', agencyRoutes);
router.use('/countries', countryRoutes);
router.use('/universities', universityRoutes);
router.use('/programs', programRoutes);
router.use('/applications', applicationRoutes);
router.use('/reviews', reviewRoutes);
router.use('/visa-statistics', visaStatisticsRoutes);
router.use('/ai', aiRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/payments', paymentRoutes);

export default router;
