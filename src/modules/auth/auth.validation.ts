import { z } from "zod";

export const signupValidationSchema = z.object({
  name: z.string({ error: "Name is required" }).min(1, { error: "Name is required" }),
  email: z.email({ error: "Invalid email address" }),
  password: z.string({ error: "Password is required" }).min(6, { error: "Password must be at least 6 characters" }),
  role: z.enum(["attendee", "organizer"], { error: "Role must be attendee or organizer" }).optional(),
});

export const loginValidationSchema = z.object({
  email: z.email({ error: "Invalid email address" }),
  password: z.string({ error: "Password is required" }).min(1, { error: "Password is required" }),
});
