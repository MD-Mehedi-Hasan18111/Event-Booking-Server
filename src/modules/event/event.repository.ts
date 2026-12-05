import { pool } from "../../config/db";
import type {
  IEventCreatePayload,
  IEvent,
  IEventWithOrganizer,
} from "./event.interface";

const toIsoTimestamp = (value: string | Date): string => {
  return value instanceof Date ? value.toISOString() : value;
};

const mapEventRow = (row: any): IEvent => {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: toIsoTimestamp(row.date),
    location: row.location,
    total_seats: Number(row.total_seats),
    available_seats: Number(row.available_seats),
    price: Number(row.price).toFixed(2),
    organizer_id: Number(row.organizer_id),
    created_at: toIsoTimestamp(row.created_at),
    updated_at: toIsoTimestamp(row.updated_at),
  };
};

const insertEvent = async (
  data: IEventCreatePayload & { organizer_id: number }
): Promise<IEvent> => {
  const { rows } = await pool.query(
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
  return mapEventRow(rows[0]);
};

const fetchEvents = async (search?: string): Promise<IEvent[]> => {
  const trimmedSearch = search?.trim();

  if (trimmedSearch) {
    const { rows } = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${trimmedSearch}%`]
    );
    return rows.map(mapEventRow);
  }

  const { rows } = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC"
  );
  return rows.map(mapEventRow);
};

const fetchEventById = async (id: number): Promise<IEvent | null> => {
  const { rows } = await pool.query(
    "SELECT * FROM events WHERE id = $1 LIMIT 1",
    [id]
  );
  return rows[0] ? mapEventRow(rows[0]) : null;
};

const fetchEventDetailsById = async (
  id: number
): Promise<IEventWithOrganizer | null> => {
  const { rows } = await pool.query(
    `SELECT e.*, u.id AS user_id, u.name AS user_name, u.email AS user_email
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1
     LIMIT 1`,
    [id]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    ...mapEventRow(row),
    organizer: {
      id: Number(row.user_id),
      name: row.user_name,
      email: row.user_email,
    },
  };
};

const countConfirmedTickets = async (eventId: number): Promise<number> => {
  const { rows } = await pool.query(
    "SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId]
  );
  return Number(rows[0].sold);
};

const countActiveBookings = async (eventId: number): Promise<number> => {
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId]
  );
  return Number(rows[0].count);
};

const patchEventById = async (
  id: number,
  fields: Record<string, any>
): Promise<IEvent> => {
  const entries = Object.entries(fields);
  const assignments = entries.map(([key], idx) => `${key} = $${idx + 1}`);
  const values = entries.map(([, value]) => value);

  assignments.push("updated_at = NOW()");
  values.push(id);

  const sql = `UPDATE events SET ${assignments.join(", ")} WHERE id = $${values.length} RETURNING *`;
  const { rows } = await pool.query(sql, values);
  return mapEventRow(rows[0]);
};

const removeEventById = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventRepository = {
  insertEvent,
  fetchEvents,
  fetchEventById,
  fetchEventDetailsById,
  countConfirmedTickets,
  countActiveBookings,
  patchEventById,
  removeEventById,
};
