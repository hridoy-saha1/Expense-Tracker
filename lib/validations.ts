import { z } from "zod";
import { CURRENCY_CODES } from "@/lib/currency";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.email("Enter a valid email").trim().toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/[0-9]/, "Password must contain a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const transactionSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  amount: z.coerce.number().positive("Amount must be greater than zero").finite(),
  type: z.enum(["income", "expense"]),
  category: z.string().trim().min(1, "Category is required").max(60),
  date: z.string().min(1, "Date is required"),
  note: z.string().trim().max(500, "Note is too long").optional().default(""),
});

export const budgetSchema = z.object({
  category: z.string().trim().min(1, "Category is required").max(60),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM format"),
  limit: z.coerce.number().positive("Budget must be greater than zero").finite(),
});

export const currencyPreferenceSchema = z.object({
  currency: z.enum(CURRENCY_CODES),
});
