import { AppError } from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";
import type {
  IBooking,
  ICreateBookingInput,
  IUserBookingItem,
} from "./booking.interface";

const bookTickets = async (
  userId: number,
  payload: ICreateBookingInput
): Promise<IBooking> => {
  const event = await eventRepository.getEventById(payload.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  if (new Date(event.date).getTime() < Date.now()) {
    throw new AppError(400, "Cannot book tickets for past events");
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = (Number(event.price) * payload.tickets_booked).toFixed(2);

  return bookingRepository.createBookingTransaction(
    payload.event_id,
    userId,
    payload.tickets_booked,
    totalPrice
  );
};

const getUserBookings = async (userId: number): Promise<IUserBookingItem[]> => {
  return bookingRepository.getBookingsByAttendeeId(userId);
};

const cancelBooking = async (
  bookingId: number,
  userId: number
): Promise<IBooking> => {
  if (isNaN(bookingId)) {
    throw new AppError(400, "Invalid booking ID");
  }

  const booking = await bookingRepository.getBookingById(bookingId);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const event = await eventRepository.getEventById(booking.event_id);
  if (!event) {
    throw new AppError(404, "Associated event not found");
  }

  if (new Date(event.date).getTime() < Date.now()) {
    throw new AppError(400, "Cannot cancel booking for an event that has already passed");
  }

  return bookingRepository.cancelBookingTransaction(
    booking.id,
    event.id,
    booking.tickets_booked
  );
};

export const bookingService = {
  bookTickets,
  getUserBookings,
  cancelBooking,
};
