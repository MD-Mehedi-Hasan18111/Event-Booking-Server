import { Router } from "express";
import { eventController } from "./event.controller";
import { ValidateRequestChecker } from "../../middleware/validate_request.middleware";
import { createEventSchema, updateEventSchema } from "./event.validation";
import { auth } from "../../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post(
  "/",
  auth("organizer"),
  ValidateRequestChecker({ body: createEventSchema }),
  eventController.handleCreateEvent
);

eventRouter.get("/", eventController.handleGetEvents);

eventRouter.get("/:id", eventController.handleGetEventById);

eventRouter.patch(
  "/:id",
  auth("organizer"),
  ValidateRequestChecker({ body: updateEventSchema }),
  eventController.handleUpdateEvent
);

eventRouter.delete("/:id", auth("organizer"), eventController.handleDeleteEvent);

export default eventRouter;
