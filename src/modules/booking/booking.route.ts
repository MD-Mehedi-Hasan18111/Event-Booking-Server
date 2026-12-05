import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { ValidateRequestChecker } from "../../middleware/validate_request.middleware";
import { createBookingValidationSchema } from "./booking.validation";
import { bookingController } from "./booking.controller";


const bookingRouter = Router();

bookingRouter.post(
  "/",
  auth("attendee", "organizer"),
  ValidateRequestChecker({ body: createBookingValidationSchema }),
  bookingController.bookTickets
);

bookingRouter.get(
  "/",
  auth("attendee", "organizer"),
  bookingController.getUserBookings
);

bookingRouter.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.cancelBooking
);


export default bookingRouter;