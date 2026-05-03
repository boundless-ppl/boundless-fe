import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .max(254, { message: "Email terlalu panjang." })
  .pipe(z.email("Silakan masukkan email yang valid."));

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, { message: "Kata sandi harus minimal 8 karakter." })
    .max(128, { message: "Kata sandi terlalu panjang." }),
});

export type LoginFormSchema = z.infer<typeof loginFormSchema>;
