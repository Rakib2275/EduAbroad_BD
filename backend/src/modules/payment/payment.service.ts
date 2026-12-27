import { NotificationType, Role } from '@prisma/client';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { ApiError } from '../../utils/apiError';

interface BkashGrantResponse {
  id_token?: string;
  statusCode?: string;
  statusMessage?: string;
}

interface BkashCreateResponse {
  paymentID?: string;
  bkashURL?: string;
  statusCode?: string;
  statusMessage?: string;
}

interface BkashExecuteResponse {
  paymentID?: string;
  trxID?: string;
  transactionStatus?: string;
  amount?: string;
  statusCode?: string;
  statusMessage?: string;
}

export class PaymentService {
  private async getBkashToken(): Promise<string> {
    if (
      !env.BKASH_BASE_URL ||
      !env.BKASH_USERNAME ||
      !env.BKASH_PASSWORD ||
      !env.BKASH_APP_KEY ||
      !env.BKASH_APP_SECRET
    ) {
      throw ApiError.internal('bKash credentials are not configured on the server');
    }

    const res = await fetch(`${env.BKASH_BASE_URL}/tokenized/checkout/token/grant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        username: env.BKASH_USERNAME,
        password: env.BKASH_PASSWORD,
      },
      body: JSON.stringify({
        app_key: env.BKASH_APP_KEY,
        app_secret: env.BKASH_APP_SECRET,
      }),
    });

    const data = (await res.json()) as BkashGrantResponse;
    if (!res.ok || !data.id_token) {
      throw ApiError.badRequest(
        data.statusMessage || 'Failed to obtain bKash authorization token'
      );
    }

    return data.id_token;
  }

  async createBkashPayment(
    userId: string,
    input: { applicationId: string; serviceId?: string; amountBdt?: number }
  ) {
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) {
      throw ApiError.notFound('Student profile not found');
    }

    const application = await prisma.application.findUnique({
      where: { id: input.applicationId },
      include: {
        agency: { include: { services: true } },
      },
    });

    if (!application || application.studentId !== student.id) {
      throw ApiError.notFound('Application not found');
    }

    let amount = input.amountBdt ?? 0;
    let serviceTitle = 'Consultancy Service';

    if (input.serviceId) {
      const srv = application.agency.services.find((s) => s.id === input.serviceId);
      if (!srv) {
        throw ApiError.notFound('Selected consultancy service not found');
      }
      amount = srv.feeBdt ?? 0;
      serviceTitle = srv.title;
    }

    if (!amount || amount <= 0) {
      throw ApiError.badRequest('Payment amount must be greater than 0 BDT');
    }

    const idToken = await this.getBkashToken();
    const callbackBase = env.BKASH_CALLBACK_URL.replace(/\/+$/, '');
    const callbackURL = `${callbackBase}/payments/bkash/callback?applicationId=${encodeURIComponent(
      application.id
    )}`;

    const createRes = await fetch(
      `${env.BKASH_BASE_URL}/tokenized/checkout/create`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: idToken,
          'X-App-Key': env.BKASH_APP_KEY,
        },
        body: JSON.stringify({
          mode: '0011',
          payerReference: application.referenceCode,
          callbackURL,
          amount: String(amount),
          currency: 'BDT',
          intent: 'sale',
          merchantInvoiceNumber: `${application.referenceCode}-${Date.now()
            .toString()
            .slice(-4)}`,
        }),
      }
    );

    const data = (await createRes.json()) as BkashCreateResponse;
    if (!createRes.ok || !data.bkashURL || !data.paymentID) {
      throw ApiError.badRequest(
        data.statusMessage || 'Failed to initiate bKash payment'
      );
    }

    return {
      paymentID: data.paymentID,
      bkashURL: data.bkashURL,
      amount,
      serviceTitle,
      applicationId: application.id,
    };
  }

  async handleBkashCallback(params: {
    paymentID?: string;
    status?: string;
    applicationId?: string;
  }) {
    const frontendBase = env.CORS_ORIGIN.split(',')[0].trim().replace(/\/+$/, '');
    const targetAppPath = params.applicationId
      ? `${frontendBase}/student/applications/${params.applicationId}`
      : `${frontendBase}/student/applications`;

    if (params.status !== 'success' || !params.paymentID) {
      return `${targetAppPath}?payment=failed&reason=${encodeURIComponent(
        params.status || 'cancelled'
      )}`;
    }

    try {
      const idToken = await this.getBkashToken();
      const execRes = await fetch(
        `${env.BKASH_BASE_URL}/tokenized/checkout/execute`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: idToken,
            'X-App-Key': env.BKASH_APP_KEY,
          },
          body: JSON.stringify({ paymentID: params.paymentID }),
        }
      );

      const execData = (await execRes.json()) as BkashExecuteResponse;
      if (
        !execRes.ok ||
        (execData.transactionStatus !== 'Completed' && execData.statusCode !== '0000')
      ) {
        return `${targetAppPath}?payment=failed&reason=${encodeURIComponent(
          execData.statusMessage || 'execution_failed'
        )}`;
      }

      if (params.applicationId) {
        const app = await prisma.application.findUnique({
          where: { id: params.applicationId },
          include: {
            student: { select: { userId: true } },
            agency: { select: { userId: true, name: true } },
          },
        });

        if (app) {
          const trxInfo = `bKash Payment Completed: ৳${execData.amount ?? ''} (TrxID: ${
            execData.trxID ?? params.paymentID
          })`;
          await prisma.$transaction([
            prisma.applicationStatusHistory.create({
              data: {
                applicationId: app.id,
                fromStatus: app.status,
                toStatus: app.status,
                changedById: app.student.userId,
                changedByRole: Role.STUDENT,
                remarks: trxInfo,
              },
            }),
            prisma.notification.create({
              data: {
                userId: app.agency.userId,
                type: NotificationType.APPLICATION_UPDATE,
                title: 'Consultancy Payment Received',
                message: `${app.referenceCode}: ${trxInfo}`,
                metadata: {
                  applicationId: app.id,
                  trxID: execData.trxID,
                  paymentID: params.paymentID,
                  amount: execData.amount,
                },
              },
            }),
            prisma.notification.create({
              data: {
                userId: app.student.userId,
                type: NotificationType.APPLICATION_UPDATE,
                title: 'Consultancy Payment Confirmed',
                message: `Your bKash payment for ${app.referenceCode} succeeded. ${trxInfo}`,
                metadata: {
                  applicationId: app.id,
                  trxID: execData.trxID,
                  paymentID: params.paymentID,
                  amount: execData.amount,
                },
              },
            }),
          ]);
        }
      }

      return `${targetAppPath}?payment=success&trxID=${encodeURIComponent(
        execData.trxID || params.paymentID
      )}`;
    } catch {
      return `${targetAppPath}?payment=failed&reason=server_error`;
    }
  }
}

export const paymentService = new PaymentService();
