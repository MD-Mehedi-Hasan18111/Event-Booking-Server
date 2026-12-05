import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { ValidateRequestChecker } from "../../middleware/validate_request.middleware";
import { createBookingSchema } from "./booking.validation";
import { bookingController } from "./booking.controller";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  auth("attendee", "organizer"),
  ValidateRequestChecker({ body: createBookingSchema }),
  bookingController.handleBookTickets
);

bookingRouter.get(
  "/",
  auth("attendee", "organizer"),
  bookingController.handleGetUserBookings
);

bookingRouter.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.handleCancelBooking
);

export default bookingRouter;
