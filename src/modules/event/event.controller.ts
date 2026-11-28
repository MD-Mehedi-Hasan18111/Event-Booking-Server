import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendReponse";

const createEvent = async (req: Request, res: Response) => {
  console.log("User: ", req.user);
  try {
    const result = await eventService.createEvent(req.body, req.user!.id);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search as string | undefined;
  const result = await eventService.getAllEvents(search);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

const getEventById = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
  const result = await eventService.getEventById(eventId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
  const result = await eventService.updateEvent(
    eventId,
    req.user!.id,
    req.user!.role,
    req.body
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
  await eventService.deleteEvent(eventId, req.user!.id, req.user!.role);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
