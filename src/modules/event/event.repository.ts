import { pool } from "../../db";
import type {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizer,
} from "./event.interface";

const formatEvent = (row: any): IEvent => {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date instanceof Date ? row.date.toISOString() : row.date,
    location: row.location,
    total_seats: Number(row.total_seats),
    available_seats: Number(row.available_seats),
    price: Number(row.price).toFixed(2),
    organizer_id: Number(row.organizer_id),
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updated_at: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
};

const createEvent = async (
  data: ICreateEventInput & { organizer_id: number }
): Promise<IEvent> => {
  const result = await pool.query(
    `INSERT INTO events 
     (title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at) 
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8, NOW(), NOW()) 
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      data.organizer_id,
    ]
  );
  return formatEvent(result.rows[0]);
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  if (search && search.trim().length > 0) {
    const searchTerm = `%${search.trim()}%`;
    const result = await pool.query(
      "SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC",
      [searchTerm]
    );
    return result.rows.map((row) => formatEvent(row));
  }

  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC"
  );
  return result.rows.map((row) => formatEvent(row));
};

const getEventById = async (id: number): Promise<IEvent | null> => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return formatEvent(result.rows[0]);
};

const getEventWithOrganizerById = async (
  id: number
): Promise<IEventWithOrganizer | null> => {
  const result = await pool.query(
    `SELECT e.*, u.id AS user_id, u.name AS user_name, u.email AS user_email 
     FROM events e 
     JOIN users u ON e.organizer_id = u.id 
     WHERE e.id = $1`,
    [id]
  );
  if (result.rowCount === 0) {
    return null;
  }
  const row = result.rows[0];
  const event = formatEvent(row);
  return {
    ...event,
    organizer: {
      id: Number(row.user_id),
      name: row.user_name,
      email: row.user_email,
    },
  };
};

const getSoldTicketsCount = async (eventId: number): Promise<number> => {
  const result = await pool.query(
    "SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId]
  );
  return Number(result.rows[0].sold);
};

const getConfirmedBookingsCount = async (eventId: number): Promise<number> => {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId]
  );
  return Number(result.rows[0].count);
};

const updateEvent = async (
  id: number,
  fields: Record<string, any>
): Promise<IEvent> => {
  const setClauses: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  for (const [key, val] of Object.entries(fields)) {
    setClauses.push(`${key} = $${paramIndex}`);
    values.push(val);
    paramIndex++;
  }

  setClauses.push(`updated_at = NOW()`);
  values.push(id);

  const query = `UPDATE events SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`;
  const result = await pool.query(query, values);
  return formatEvent(result.rows[0]);
};

const deleteEvent = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  getEventWithOrganizerById,
  getSoldTicketsCount,
  getConfirmedBookingsCount,
  updateEvent,
  deleteEvent,
};
