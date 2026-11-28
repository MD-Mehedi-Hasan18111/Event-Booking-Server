import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";
import type {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizer,
  IUpdateEventInput,
} from "./event.interface";

const createEvent = async (
  payload: ICreateEventInput,
  organizerId: number
): Promise<IEvent> => {
  return eventRepository.createEvent({
    ...payload,
    organizer_id: organizerId,
  });
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  return eventRepository.getAllEvents(search);
};

const getEventById = async (id: number): Promise<IEventWithOrganizer> => {
  if (isNaN(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getEventWithOrganizerById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const updateEvent = async (
  id: number,
  userId: number,
  userRole: string,
  payload: IUpdateEventInput
): Promise<IEvent> => {
  if (isNaN(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!payload || Object.keys(payload).length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const event = await eventRepository.getEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (userRole !== "organizer" || event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden access");
  }

  const updateFields: Record<string, any> = { ...payload };

  if (payload.total_seats !== undefined) {
    const sold = await eventRepository.getSoldTicketsCount(id);
    const newAvailableSeats = payload.total_seats - sold;
    if (newAvailableSeats < 0) {
      throw new AppError(400, "Total seats cannot be less than tickets already sold");
    }
    updateFields.available_seats = newAvailableSeats;
  }

  return eventRepository.updateEvent(id, updateFields);
};

const deleteEvent = async (
  id: number,
  userId: number,
  userRole: string
): Promise<void> => {
  if (isNaN(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (userRole !== "organizer" || event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden access");
  }

  const confirmedCount = await eventRepository.getConfirmedBookingsCount(id);
  if (confirmedCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
