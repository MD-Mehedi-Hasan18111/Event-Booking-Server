import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendReponse";

const sendError = (res: Response, error: any): void => {
  sendResponse(res, {
    statusCode: error?.statusCode || 500,
    success: false,
    message: error?.message || "Internal server error",
    error: error?.errors || error,
  });
};

const handleCreateEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const created = await eventService.addEvent(req.body, req.user!.id);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: created,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleGetEvents = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = req.query.search as string | undefined;
    const events = await eventService.listEvents(search);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleGetEventById = async (req: Request, res: Response): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    const event = await eventService.getSingleEvent(eventId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleUpdateEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    const updated = await eventService.modifyEvent(
      eventId,
      req.user!.id,
      req.user!.role,
      req.body
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: updated,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleDeleteEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    await eventService.removeEvent(eventId, req.user!.id, req.user!.role);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    sendError(res, error);
  }
};

export const eventController = {
  handleCreateEvent,
  handleGetEvents,
  handleGetEventById,
  handleUpdateEvent,
  handleDeleteEvent,
};
