import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendReponse";

const sendError = (res: Response, error: any): void => {
  sendResponse(res, {
    statusCode: error?.statusCode || 500,
    success: false,
    message: error?.message || "Internal server error",
    error: error?.errors || error,
  });
};

const handleBookTickets = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await bookingService.reserveTickets(req.user!.id, req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleGetUserBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const bookings = await bookingService.listUserBookings(req.user!.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const handleCancelBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const bookingId = Number(req.params.id);
    const cancelled = await bookingService.abortBooking(bookingId, req.user!.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: cancelled,
    });
  } catch (error) {
    sendError(res, error);
  }
};

export const bookingController = {
  handleBookTickets,
  handleGetUserBookings,
  handleCancelBooking,
};
