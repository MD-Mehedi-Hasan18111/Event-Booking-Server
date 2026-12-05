import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";
import type {
  IEventCreatePayload,
  IEvent,
  IEventWithOrganizer,
  IEventUpdatePayload,
} from "./event.interface";

const assertValidEventId = (id: number): void => {
  if (Number.isNaN(id)) {
    throw new AppError(400, "Invalid event ID");
  }
};

const assertOrganizerOwnership = (
  event: IEvent,
  userId: number,
  userRole: string
): void => {
  if (userRole !== "organizer" || event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden access");
  }
};

const addEvent = async (
  payload: IEventCreatePayload,
  organizerId: number
): Promise<IEvent> => {
  return eventRepository.insertEvent({
    ...payload,
    organizer_id: organizerId,
  });
};

const listEvents = async (search?: string): Promise<IEvent[]> => {
  return eventRepository.fetchEvents(search);
};

const getSingleEvent = async (id: number): Promise<IEventWithOrganizer> => {
  assertValidEventId(id);

  const event = await eventRepository.fetchEventDetailsById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const modifyEvent = async (
  id: number,
  userId: number,
  userRole: string,
  payload: IEventUpdatePayload
): Promise<IEvent> => {
  assertValidEventId(id);

  if (!payload || Object.keys(payload).length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const existingEvent = await eventRepository.fetchEventById(id);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  assertOrganizerOwnership(existingEvent, userId, userRole);

  const changes: Record<string, any> = { ...payload };

  if (payload.total_seats !== undefined) {
    const soldTickets = await eventRepository.countConfirmedTickets(id);
    const recalculatedSeats = payload.total_seats - soldTickets;
    if (recalculatedSeats < 0) {
      throw new AppError(400, "Total seats cannot be less than tickets already sold");
    }
    changes.available_seats = recalculatedSeats;
  }

  return eventRepository.patchEventById(id, changes);
};

const removeEvent = async (
  id: number,
  userId: number,
  userRole: string
): Promise<void> => {
  assertValidEventId(id);

  const existingEvent = await eventRepository.fetchEventById(id);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  assertOrganizerOwnership(existingEvent, userId, userRole);

  const activeBookings = await eventRepository.countActiveBookings(id);
  if (activeBookings > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await eventRepository.removeEventById(id);
};

export const eventService = {
  addEvent,
  listEvents,
  getSingleEvent,
  modifyEvent,
  removeEvent,
};
