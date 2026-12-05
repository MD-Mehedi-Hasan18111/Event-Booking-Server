import { AppError } from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";
import type {
  IBooking,
  IBookingPayload,
  IUserBookingItem,
} from "./booking.interface";

const hasEventPassed = (eventDate: string | Date): boolean => {
  return new Date(eventDate).getTime() < Date.now();
};

const reserveTickets = async (
  userId: number,
  payload: IBookingPayload
): Promise<IBooking> => {
  const targetEvent = await eventRepository.fetchEventById(payload.event_id);
  if (!targetEvent) {
    throw new AppError(404, "Event not found");
  }

  if (targetEvent.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  if (hasEventPassed(targetEvent.date)) {
    throw new AppError(400, "Cannot book tickets for past events");
  }

  if (targetEvent.available_seats < payload.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const calculatedTotal = (
    Number(targetEvent.price) * payload.tickets_booked
  ).toFixed(2);

  return bookingRepository.executeBookingCreation(
    payload.event_id,
    userId,
    payload.tickets_booked,
    calculatedTotal
  );
};

const listUserBookings = async (
  userId: number
): Promise<IUserBookingItem[]> => {
  return bookingRepository.fetchUserBookings(userId);
};

const abortBooking = async (
  bookingId: number,
  userId: number
): Promise<IBooking> => {
  if (Number.isNaN(bookingId)) {
    throw new AppError(400, "Invalid booking ID");
  }

  const existingBooking = await bookingRepository.fetchBookingById(bookingId);
  if (!existingBooking) {
    throw new AppError(404, "Booking not found");
  }

  if (existingBooking.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (existingBooking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const targetEvent = await eventRepository.fetchEventById(
    existingBooking.event_id
  );
  if (!targetEvent) {
    throw new AppError(404, "Associated event not found");
  }

  if (hasEventPassed(targetEvent.date)) {
    throw new AppError(
      400,
      "Cannot cancel booking for an event that has already passed"
    );
  }

  return bookingRepository.executeBookingCancellation(
    existingBooking.id,
    targetEvent.id,
    existingBooking.tickets_booked
  );
};

export const bookingService = {
  reserveTickets,
  listUserBookings,
  abortBooking,
};
