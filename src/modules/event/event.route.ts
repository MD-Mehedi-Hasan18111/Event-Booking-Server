import { Router } from "express";
import { eventController } from "./event.controller";
import { validateRequest } from "../../middleware/validate_request.middleware";
import { createEventValidationSchema, updateEventValidationSchema } from "./event.validation";
import { auth } from "../../middleware/auth.middleware";
const eventRouter = Router();

eventRouter.post(
  "/",
  auth("organizer"),
  validateRequest({ body: createEventValidationSchema }),
  eventController.createEvent
);

eventRouter.get("/", eventController.getAllEvents);

eventRouter.get("/:id", eventController.getEventById);

eventRouter.patch(
  "/:id",
  auth("organizer"),
  validateRequest({ body: updateEventValidationSchema }),
  eventController.updateEvent
);

eventRouter.delete("/:id", auth("organizer"), eventController.deleteEvent);

export default eventRouter;
