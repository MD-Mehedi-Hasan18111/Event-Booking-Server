import { z } from "zod";

const positiveIntField = (requiredMsg: string, intMsg: string, positiveMsg: string) =>
  z
    .number({ error: requiredMsg })
    .int({ message: intMsg })
    .positive({ message: positiveMsg });

export const createBookingSchema = z.object({
  event_id: positiveIntField(
    "Event ID is required",
    "Event ID must be an integer",
    "Event ID must be positive"
  ),
  tickets_booked: positiveIntField(
    "Tickets booked is required",
    "Tickets booked must be an integer",
    "Tickets booked must be greater than 0"
  ),
});
