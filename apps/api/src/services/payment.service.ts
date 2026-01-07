import { config } from '../config/index.js';
import { prisma } from '../db/client.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

// Payment method types
export type PaymentMethodType = 'cash' | 'card' | 'cashplus' | 'inwi_money' | 'wallet';

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  reference?: string;
  message?: string;
  messageAr?: string;
}

// ==================== CASH PAYMENT ====================
// Cash is handled at ride completion - no processing needed

// ==================== CASH PLUS INTEGRATION ====================
// CashPlus is Morocco's leading mobile payment platform
// API Documentation: https://api.cashplus.ma/docs

interface CashPlusPaymentRequest {
  merchantId: string;
  amount: number;
  currency: string;
  customerPhone: string;
  description: string;
  callbackUrl: string;
}

export const processCashPlusPayment = async (
  amount: number,
  customerPhone: string,
  rideId: string
): Promise<PaymentResult> => {
  if (!config.payment.cashplus.apiKey || !config.payment.cashplus.merchantId) {
    logger.warn('CashPlus not configured');
    return {
      success: false,
      message: 'CashPlus payment not available',
      messageAr: 'الدفع عبر كاش بلوس غير متاح',
    };
  }

  try {
    // In production, this would call the CashPlus API
    // For now, we simulate the integration
    const paymentRequest: CashPlusPaymentRequest = {
      merchantId: config.payment.cashplus.merchantId,
      amount,
      currency: 'MAD',
      customerPhone,
      description: `Khattaf Ride #${rideId}`,
      callbackUrl: `${process.env.API_URL}/webhooks/cashplus`,
    };

    logger.info({ paymentRequest }, 'Initiating CashPlus payment');

    // Simulate API call
    // const response = await fetch('https://api.cashplus.ma/v1/payments', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${config.payment.cashplus.apiKey}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(paymentRequest),
    // });

    // Simulated successful response
    const transactionId = `CP${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

    return {
      success: true,
      transactionId,
      reference: transactionId,
      message: 'Payment request sent to CashPlus',
      messageAr: 'تم إرسال طلب الدفع إلى كاش بلوس',
    };
  } catch (error) {
    logger.error({ error }, 'CashPlus payment failed');
    throw new AppError(
      'CashPlus payment failed',
      500,
      'CASHPLUS_ERROR',
      'فشل الدفع عبر كاش بلوس'
    );
  }
};

// ==================== INWI MONEY INTEGRATION ====================
// Inwi Money is Morocco's mobile money service by Inwi telecom
// Works via USSD and mobile app

interface InwiMoneyPaymentRequest {
  merchantCode: string;
  amount: number;
  phoneNumber: string;
  transactionRef: string;
  description: string;
}

export const processInwiMoneyPayment = async (
  amount: number,
  customerPhone: string,
  rideId: string
): Promise<PaymentResult> => {
  if (!config.payment.inwiMoney.apiKey) {
    logger.warn('Inwi Money not configured');
    return {
      success: false,
      message: 'Inwi Money payment not available',
      messageAr: 'الدفع عبر إنوي موني غير متاح',
    };
  }

  try {
    const transactionRef = `IM${Date.now()}`;

    const paymentRequest: InwiMoneyPaymentRequest = {
      merchantCode: 'KHATTAF',
      amount,
      phoneNumber: customerPhone,
      transactionRef,
      description: `Khattaf Ride Payment`,
    };

    logger.info({ paymentRequest }, 'Initiating Inwi Money payment');

    // In production, this would call the Inwi Money API
    // The customer receives a USSD prompt to confirm payment

    // Simulated successful response
    return {
      success: true,
      transactionId: transactionRef,
      reference: transactionRef,
      message: 'Payment request sent. Please confirm on your phone.',
      messageAr: 'تم إرسال طلب الدفع. الرجاء التأكيد من هاتفك.',
    };
  } catch (error) {
    logger.error({ error }, 'Inwi Money payment failed');
    throw new AppError(
      'Inwi Money payment failed',
      500,
      'INWI_MONEY_ERROR',
      'فشل الدفع عبر إنوي موني'
    );
  }
};

// ==================== CARD PAYMENT (STRIPE) ====================

export const processCardPayment = async (
  amount: number,
  paymentMethodId: string,
  customerId: string,
  rideId: string
): Promise<PaymentResult> => {
  if (!config.payment.stripe.secretKey) {
    logger.warn('Stripe not configured');
    return {
      success: false,
      message: 'Card payment not available',
      messageAr: 'الدفع بالبطاقة غير متاح',
    };
  }

  try {
    const stripe = await import('stripe');
    const stripeClient = new stripe.default(config.payment.stripe.secretKey);

    // Create payment intent
    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amount in cents
      currency: 'mad',
      customer: customerId,
      payment_method: paymentMethodId,
      confirm: true,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
      metadata: {
        rideId,
        platform: 'khattaf',
      },
    });

    if (paymentIntent.status === 'succeeded') {
      return {
        success: true,
        transactionId: paymentIntent.id,
        reference: paymentIntent.id,
        message: 'Payment successful',
        messageAr: 'تم الدفع بنجاح',
      };
    } else {
      return {
        success: false,
        message: 'Payment requires additional action',
        messageAr: 'الدفع يتطلب إجراء إضافي',
      };
    }
  } catch (error: any) {
    logger.error({ error }, 'Stripe payment failed');
    throw new AppError(
      error.message || 'Card payment failed',
      500,
      'STRIPE_ERROR',
      'فشل الدفع بالبطاقة'
    );
  }
};

// ==================== WALLET PAYMENT ====================
// In-app wallet for faster payments

export const processWalletPayment = async (
  passengerId: string,
  amount: number,
  rideId: string
): Promise<PaymentResult> => {
  // Check wallet balance
  const wallet = await prisma.passenger.findUnique({
    where: { id: passengerId },
    select: { id: true }, // In real implementation, would have wallet balance
  });

  if (!wallet) {
    throw new AppError(
      'Wallet not found',
      404,
      'WALLET_NOT_FOUND',
      'المحفظة غير موجودة'
    );
  }

  // In real implementation, would:
  // 1. Check balance
  // 2. Deduct amount
  // 3. Create transaction record

  const transactionId = `WL${Date.now()}`;

  return {
    success: true,
    transactionId,
    reference: transactionId,
    message: 'Paid from wallet',
    messageAr: 'تم الدفع من المحفظة',
  };
};

// ==================== PROCESS RIDE PAYMENT ====================

export const processRidePayment = async (
  rideId: string,
  amount: number,
  paymentMethod: PaymentMethodType,
  passengerId: string
): Promise<PaymentResult> => {
  // Get passenger info
  const passenger = await prisma.passenger.findUnique({
    where: { id: passengerId },
    include: { user: true },
  });

  if (!passenger) {
    throw new AppError(
      'Passenger not found',
      404,
      'PASSENGER_NOT_FOUND',
      'الراكب غير موجود'
    );
  }

  let result: PaymentResult;

  switch (paymentMethod) {
    case 'cash':
      result = {
        success: true,
        message: 'Cash payment - collect from passenger',
        messageAr: 'الدفع نقداً - يتم التحصيل من الراكب',
      };
      break;

    case 'cashplus':
      result = await processCashPlusPayment(amount, passenger.user.phone, rideId);
      break;

    case 'inwi_money':
      result = await processInwiMoneyPayment(amount, passenger.user.phone, rideId);
      break;

    case 'card':
      // Would need payment method ID from passenger's saved cards
      result = {
        success: false,
        message: 'Card payment requires setup',
        messageAr: 'الدفع بالبطاقة يتطلب إعداد',
      };
      break;

    case 'wallet':
      result = await processWalletPayment(passengerId, amount, rideId);
      break;

    default:
      result = {
        success: false,
        message: 'Unknown payment method',
        messageAr: 'طريقة دفع غير معروفة',
      };
  }

  // Create transaction record
  if (result.success) {
    await prisma.transaction.create({
      data: {
        passengerId,
        rideId,
        type: 'RIDE_PAYMENT',
        status: paymentMethod === 'cash' ? 'PENDING' : 'COMPLETED',
        amount,
        currency: 'MAD',
        paymentMethod: paymentMethod.toUpperCase() as any,
        gatewayRef: result.transactionId,
        completedAt: paymentMethod === 'cash' ? null : new Date(),
      },
    });

    logger.info({
      rideId,
      amount,
      paymentMethod,
      transactionId: result.transactionId,
    }, 'Payment processed');
  }

  return result;
};

// ==================== DRIVER PAYOUT ====================

export const calculateDriverEarnings = (
  rideAmount: number,
  rideType: string
): { gross: number; commission: number; net: number } => {
  let commissionRate: number;

  switch (rideType) {
    case 'GRAND_TAXI':
      commissionRate = config.commission.grandTaxi;
      break;
    case 'PREMIUM':
      commissionRate = config.commission.premium;
      break;
    default:
      commissionRate = config.commission.standard;
  }

  const commission = rideAmount * commissionRate;
  const net = rideAmount - commission;

  return {
    gross: rideAmount,
    commission: Math.round(commission * 100) / 100,
    net: Math.round(net * 100) / 100,
  };
};

export const createDriverEarning = async (
  driverId: string,
  rideId: string,
  rideAmount: number,
  rideType: string
): Promise<void> => {
  const { gross, commission, net } = calculateDriverEarnings(rideAmount, rideType);

  await prisma.earning.create({
    data: {
      driverId,
      rideId,
      grossAmount: gross,
      commission,
      netAmount: net,
    },
  });

  // Update driver total earnings
  await prisma.driver.update({
    where: { id: driverId },
    data: {
      totalEarnings: { increment: net },
    },
  });

  logger.info({
    driverId,
    rideId,
    gross,
    commission,
    net,
  }, 'Driver earning created');
};
