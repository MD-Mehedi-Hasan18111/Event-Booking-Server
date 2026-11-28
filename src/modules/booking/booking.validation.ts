import { z } from "zod";

export const createBookingValidationSchema = z.object({
  event_id: z
    .number({ error: "Event ID is required" })
    .int({ message: "Event ID must be an integer" })
    .positive({ message: "Event ID must be positive" }),
  tickets_booked: z
    .number({ error: "Tickets booked is required" })
    .int({ message: "Tickets booked must be an integer" })
    .positive({ message: "Tickets booked must be greater than 0" }),
});
