import { z } from "zod";

const validDateString = z
  .string({ error: "Date is required" })
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid date format",
  });

export const createEventSchema = z.object({
  title: z.string({ error: "Title is required" }).min(1, { message: "Title is required" }),
  description: z.string({ error: "Description is required" }).min(1, { message: "Description is required" }),
  category: z.string({ error: "Category is required" }).min(1, { message: "Category is required" }),
  date: validDateString,
  location: z.string({ error: "Location is required" }).min(1, { message: "Location is required" }),
  total_seats: z
    .number({ error: "Total seats is required" })
    .int({ message: "Total seats must be an integer" })
    .positive({ message: "Total seats must be greater than 0" }),
  price: z.number({ error: "Price is required" }).min(0, { message: "Price must be 0 or greater" }),
});

export const updateEventSchema = z
  .object({
    title: z.string().min(1, { message: "Title cannot be empty" }).optional(),
    description: z.string().min(1, { message: "Description cannot be empty" }).optional(),
    category: z.string().min(1, { message: "Category cannot be empty" }).optional(),
    date: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), { message: "Invalid date format" })
      .optional(),
    location: z.string().min(1, { message: "Location cannot be empty" }).optional(),
    total_seats: z
      .number()
      .int({ message: "Total seats must be an integer" })
      .positive({ message: "Total seats must be greater than 0" })
      .optional(),
    price: z.number().min(0, { message: "Price must be 0 or greater" }).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });
