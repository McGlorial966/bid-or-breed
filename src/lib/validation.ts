import { z } from 'zod';

// Authentication validation schemas
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .nonempty({ message: "Email is required" })
    .email({ message: "Invalid email format" })
    .max(255, { message: "Email must be less than 255 characters" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .max(128, { message: "Password must be less than 128 characters" })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message: "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    })
});

export const signupSchema = loginSchema.extend({
  confirmPassword: z.string(),
  full_name: z
    .string()
    .trim()
    .nonempty({ message: "Full name is required" })
    .max(100, { message: "Full name must be less than 100 characters" })
    .regex(/^[a-zA-Z\s\-']+$/, { message: "Full name can only contain letters, spaces, hyphens, and apostrophes" }),
  account_type: z.enum(['general_user', 'bidder', 'breeder'])
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

// Profile validation schemas
export const profileUpdateSchema = z.object({
  full_name: z
    .string()
    .trim()
    .nonempty({ message: "Full name is required" })
    .max(100, { message: "Full name must be less than 100 characters" })
    .regex(/^[a-zA-Z\s\-']+$/, { message: "Full name can only contain letters, spaces, hyphens, and apostrophes" }),
  bio: z
    .string()
    .max(500, { message: "Bio must be less than 500 characters" })
    .optional(),
  location: z
    .string()
    .max(100, { message: "Location must be less than 100 characters" })
    .optional(),
  website_url: z
    .string()
    .url({ message: "Invalid website URL" })
    .max(255, { message: "Website URL must be less than 255 characters" })
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, { message: "Invalid phone number format" })
    .optional()
    .or(z.literal(""))
});

// Financial validation schemas
export const paymentMethodSchema = z.object({
  payment_type: z.enum(['credit_card', 'paypal', 'bank_account']),
  card_last_four: z
    .string()
    .regex(/^\d{4}$/, { message: "Last four digits must be exactly 4 numbers" })
    .optional(),
  card_brand: z
    .string()
    .max(20, { message: "Card brand must be less than 20 characters" })
    .optional(),
  paypal_email: z
    .string()
    .email({ message: "Invalid PayPal email format" })
    .max(255, { message: "PayPal email must be less than 255 characters" })
    .optional(),
  bank_account_name: z
    .string()
    .max(100, { message: "Bank account name must be less than 100 characters" })
    .optional(),
  bank_name: z
    .string()
    .max(100, { message: "Bank name must be less than 100 characters" })
    .optional()
});

export const walletTransactionSchema = z.object({
  amount: z
    .number()
    .positive({ message: "Amount must be positive" })
    .max(1000000, { message: "Amount cannot exceed $1,000,000" })
    .multipleOf(0.01, { message: "Amount must have at most 2 decimal places" }),
  type: z.enum(['deposit', 'withdrawal', 'payment', 'refund']),
  description: z
    .string()
    .max(255, { message: "Description must be less than 255 characters" })
    .optional()
});

// Content validation schemas
export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .nonempty({ message: "Title is required" })
    .max(200, { message: "Title must be less than 200 characters" }),
  content: z
    .string()
    .trim()
    .nonempty({ message: "Content is required" })
    .max(5000, { message: "Content must be less than 5000 characters" }),
  category: z
    .string()
    .nonempty({ message: "Category is required" })
    .max(50, { message: "Category must be less than 50 characters" }),
  tags: z
    .array(z.string().max(30, { message: "Tag must be less than 30 characters" }))
    .max(10, { message: "Maximum 10 tags allowed" })
    .optional()
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .nonempty({ message: "Comment cannot be empty" })
    .max(1000, { message: "Comment must be less than 1000 characters" })
});

// Animal listing validation schemas
export const animalSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty({ message: "Animal name is required" })
    .max(100, { message: "Animal name must be less than 100 characters" })
    .regex(/^[a-zA-Z\s\-']+$/, { message: "Animal name can only contain letters, spaces, hyphens, and apostrophes" }),
  species: z
    .string()
    .nonempty({ message: "Species is required" })
    .max(50, { message: "Species must be less than 50 characters" }),
  breed: z
    .string()
    .nonempty({ message: "Breed is required" })
    .max(100, { message: "Breed must be less than 100 characters" }),
  gender: z.enum(['male', 'female']),
  age_months: z
    .number()
    .int({ message: "Age must be a whole number" })
    .min(0, { message: "Age cannot be negative" })
    .max(300, { message: "Age cannot exceed 25 years" }),
  price: z
    .number()
    .positive({ message: "Price must be positive" })
    .max(1000000, { message: "Price cannot exceed $1,000,000" })
    .multipleOf(0.01, { message: "Price must have at most 2 decimal places" })
    .optional(),
  description: z
    .string()
    .max(2000, { message: "Description must be less than 2000 characters" })
    .optional(),
  health_status: z
    .string()
    .max(500, { message: "Health status must be less than 500 characters" })
    .optional(),
  vaccination_status: z
    .string()
    .max(500, { message: "Vaccination status must be less than 500 characters" })
    .optional(),
  registration_number: z
    .string()
    .max(100, { message: "Registration number must be less than 100 characters" })
    .optional()
});

// Security validation helpers
export const sanitizeHtml = (input: string): string => {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

export const validateFileType = (fileName: string, allowedTypes: string[]): boolean => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  return extension ? allowedTypes.includes(extension) : false;
};

export const validateFileSize = (fileSize: number, maxSizeMB: number): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return fileSize <= maxSizeBytes;
};

// Type exports for TypeScript
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type PaymentMethodInput = z.infer<typeof paymentMethodSchema>;
export type WalletTransactionInput = z.infer<typeof walletTransactionSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type AnimalInput = z.infer<typeof animalSchema>;