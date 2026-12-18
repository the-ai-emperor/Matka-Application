import { z } from "zod";
import { paymentStatusValues } from "@repo/database/enums/payment_status";
import { payoutMethodTypeValues } from "@repo/database/enums/payout_method_type";
import { transactionKindValues } from "@repo/database/enums/transaction_kind";
import { transactionStatusValues } from "@repo/database/enums/transaction_status";

export const transactionIdSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
});

export const listTransactionsSchema = z.object({
  authId: z.string().uuid().optional(),
  kind: z
    .union([
      z.enum(transactionKindValues),
      z.literal("all"),
      z.literal("other"),
    ])
    .optional(),
  status: z
    .union([z.enum(transactionStatusValues), z.literal("all")])
    .optional(),
  search: z.string().trim().optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
  sortBy: z.enum(["created_at", "amount", "status", "kind"]).optional(),
  sortDirection: z.enum(["asc", "desc"]).optional(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export const transactionStatsParamsSchema = z.object({
  authId: z.string().uuid().optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
});

export const updateTransactionStatusSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
  status: z.enum(["success", "failed"]),
  note: z.string().trim().max(500).optional(),
});

export const updateTransactionDetailsSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
  amount: z.number().int().positive("Amount must be greater than 0").optional(),
  kind: z.enum(transactionKindValues).optional(),
  status: z.enum(transactionStatusValues).optional(),
  note: z.string().trim().max(500).optional(),
  systemNote: z.string().trim().max(500).optional(),
});

export const requestManualDepositSchema = z.object({
  amount: z.number().int().positive("Amount must be greater than 0"),
  utr: z.string().trim().max(64).optional(),
});

export const requestManualWithdrawalSchema = z.object({
  amount: z.number().int().positive("Amount must be greater than 0"),
  payoutMethodId: z.string().uuid("Select a valid payout method"),
});

export const createPayoutMethodSchema = z
  .object({
    type: z.enum(payoutMethodTypeValues),
    title: z.string().trim().max(80).optional(),
    upiId: z.string().trim().max(120).optional(),
    bankName: z.string().trim().max(120).optional(),
    accountNumber: z.string().trim().max(32).optional(),
    ifscCode: z.string().trim().max(20).optional(),
    accountHolderName: z.string().trim().max(120).optional(),
    phoneNumber: z.string().trim().max(15).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.type === "upi" && !val.upiId?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["upiId"],
        message: "UPI ID is required",
      });
    }
    if (val.type === "bank") {
      if (!val.bankName?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["bankName"],
          message: "Bank name is required",
        });
      }
      if (!val.accountNumber?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["accountNumber"],
          message: "Account number is required",
        });
      }
      if (!val.ifscCode?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["ifscCode"],
          message: "IFSC code is required",
        });
      }
    }
    if (
      val.type === "phone" &&
      !/^[0-9]{10}$/.test(val.phoneNumber?.trim() || "")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["phoneNumber"],
        message: "Valid 10-digit phone number is required",
      });
    }
  });

export const payoutMethodIdSchema = z.object({
  id: z.string().uuid("Invalid payout method ID"),
});

export const adminWalletAdjustmentSchema = z.object({
  authId: z.string().uuid("Invalid user ID"),
  type: z.enum(["add", "deduct"]),
  amount: z.number().int().positive("Amount must be greater than 0"),
  note: z.string().trim().max(500).optional(),
});

export type ListTransactionsInput = z.infer<typeof listTransactionsSchema>;
export type TransactionStatsParamsInput = z.infer<
  typeof transactionStatsParamsSchema
>;
export type UpdateTransactionStatusInput = z.infer<
  typeof updateTransactionStatusSchema
>;
export type UpdateTransactionDetailsInput = z.infer<
  typeof updateTransactionDetailsSchema
>;
export type RequestManualDepositInput = z.infer<
  typeof requestManualDepositSchema
>;
export type RequestManualWithdrawalInput = z.infer<
  typeof requestManualWithdrawalSchema
>;
export type CreatePayoutMethodInput = z.infer<typeof createPayoutMethodSchema>;
export const initiateAutomaticDepositSchema = z.object({
  amount: z.number().int().positive("Amount must be greater than 0"),
});

export const createDepositOrderSchema = z
  .object({
    amountRupees: z
      .number()
      .int()
      .positive("Amount must be greater than 0")
      .optional(),
    transactionId: z.string().uuid("Invalid transaction ID").optional(),
  })
  .refine(
    (val) => Boolean(val.transactionId) || typeof val.amountRupees === "number",
    {
      message: "Amount or transaction ID is required",
    },
  );

export const checkPaymentStatusSchema = z
  .object({
    paymentId: z.string().uuid("Invalid payment ID").optional(),
    transactionId: z.string().uuid("Invalid transaction ID").optional(),
    action: z.enum(["check", "cancel"]).optional(),
  })
  .refine((val) => Boolean(val.paymentId || val.transactionId), {
    message: "Payment ID or transaction ID is required",
  });

export const paymentIdSchema = z.object({
  id: z.string().uuid("Invalid payment ID"),
});

export const listPaymentsSchema = z.object({
  status: z.union([z.enum(paymentStatusValues), z.literal("all")]).optional(),
  search: z.string().trim().optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
  sortBy: z.enum(["created_at", "amount", "status"]).optional(),
  sortDirection: z.enum(["asc", "desc"]).optional(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export const paymentStatsParamsSchema = z.object({
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
});

export type AdminWalletAdjustmentInput = z.infer<
  typeof adminWalletAdjustmentSchema
>;
export type InitiateAutomaticDepositInput = z.infer<
  typeof initiateAutomaticDepositSchema
>;
export type CreateDepositOrderInput = z.infer<typeof createDepositOrderSchema>;
export type CheckPaymentStatusInput = z.infer<typeof checkPaymentStatusSchema>;
export type ListPaymentsInput = z.infer<typeof listPaymentsSchema>;
export type PaymentStatsParamsInput = z.infer<typeof paymentStatsParamsSchema>;
