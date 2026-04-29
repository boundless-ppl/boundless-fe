import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .max(254, { message: "Email terlalu panjang." })
  .pipe(z.email("Silakan masukkan email yang valid."));

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama harus terdiri dari minimal 2 karakter.")
      .max(120, "Nama terlalu panjang."),
    email: emailSchema,
    password: z
      .string()
      .min(8, "Kata sandi harus terdiri dari minimal 8 karakter.")
      .max(128, "Kata sandi terlalu panjang.")
      .regex(/[A-Z]/, "Kata sandi harus mengandung huruf kapital.")
      .regex(/[a-z]/, "Kata sandi harus mengandung huruf kecil.")
      .regex(/\d/, "Kata sandi harus mengandung angka.")
      .regex(/[!@#$%^&*(),.?":{}|<>]/, "Kata sandi harus mengandung karakter khusus."),
    confirmPassword: z.string(),
    acceptedPrivacyPolicy: z.boolean().refine((value) => value, {
      message: "Anda harus menyetujui kebijakan privasi.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export type RegisterFormSchema = z.infer<typeof registerFormSchema>;
