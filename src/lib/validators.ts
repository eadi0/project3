import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Please enter a valid email address.");
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(100, "Password is too long.")
  .regex(/[A-Za-z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: emailSchema,
  password: passwordSchema,
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter the full name.").max(80),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number."),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit PIN code."),
  line1: z.string().trim().min(3, "Please enter flat, house no., building or apartment.").max(120),
  line2: z.string().trim().max(120).optional().or(z.literal("")),
  landmark: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Please enter the town or city.").max(60),
  state: z.string().trim().min(2, "Please select a state.").max(60),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullish(),
  quantity: z.number().int().min(1).max(10),
});

export const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Your cart is empty.").max(50),
  addressId: z.string().min(1, "Please choose a delivery address."),
  paymentMethod: z.enum(["CARD", "UPI", "NETBANKING", "COD"]),
  couponCode: z.string().trim().toUpperCase().max(30).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1, "Please select a star rating.").max(5),
  title: z.string().trim().min(3, "Please add a headline.").max(120),
  body: z.string().trim().min(10, "Please write at least 10 characters.").max(3000),
  images: z.array(z.string().max(500)).max(4).default([]),
});

export const questionSchema = z.object({
  productId: z.string().min(1),
  text: z.string().trim().min(8, "Please write a complete question.").max(500),
});

export const productSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(200),
  brand: z.string().trim().min(1, "Brand is required.").max(60),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(5000),
  bullets: z.array(z.string().trim().min(1).max(300)).max(10),
  specs: z.record(z.string(), z.string()),
  images: z.array(z.string().min(1).max(500)).min(1, "Add at least one image.").max(8),
  price: z.number().int().min(1, "Price must be at least ₹1."),
  mrp: z.number().int().min(1, "MRP must be at least ₹1."),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1, "Choose a category."),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  subcategory: z.string().trim().max(80).nullable().optional(),
  sizeLabel: z.string().trim().max(30).nullable().optional(),
  deliveryDays: z.number().int().min(1).max(30).default(3),
  badges: z.array(z.enum(["Best Seller", "Dukan's Choice"])).max(2).default([]),
  dealEndsAt: z.string().nullable().optional(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        color: z.string().trim().max(40).nullable().optional(),
        size: z.string().trim().max(40).nullable().optional(),
        stock: z.number().int().min(0),
        price: z.number().int().min(1).nullable().optional(),
        mrp: z.number().int().min(1).nullable().optional(),
      })
    )
    .max(50),
}).refine((p) => p.mrp >= p.price, { message: "MRP cannot be lower than the selling price.", path: ["mrp"] });

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Use 3–20 letters or numbers."),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().min(1),
  minOrder: z.number().int().min(0),
  maxDiscount: z.number().int().min(1).nullable(),
  usageLimit: z.number().int().min(1).nullable(),
  isActive: z.boolean(),
  expiresAt: z.string().nullable(),
}).refine((c) => c.type !== "PERCENT" || c.value <= 90, { message: "Percentage cannot exceed 90%.", path: ["value"] });

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(100),
  subtitle: z.string().trim().max(200).optional().or(z.literal("")),
  image: z.string().trim().max(500).optional().or(z.literal("")),
  ctaText: z.string().trim().min(1).max(30),
  link: z.string().trim().startsWith("/", "Link must be a path on this site, e.g. /deals").max(200),
  bgFrom: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  bgTo: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  isActive: z.boolean(),
  sort: z.number().int(),
});

export function firstError(e: z.ZodError): string {
  return e.issues[0]?.message ?? "Invalid input.";
}
