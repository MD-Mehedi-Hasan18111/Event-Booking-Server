import type { PoolClient } from "pg";
import type { IBooking, IUserBookingItem } from "./booking.interface";
import { pool } from "../../config/db";

const toIsoTimestamp = (value: string | Date): string => {
  return value instanceof Date ? value.toISOString() : value;
};

const mapBookingRow = (row: any): IBooking => {
  return {
    id: Number(row.id),
    event_id: Number(row.event_id),
    attendee_id: Number(row.attendee_id),
    tickets_booked: Number(row.tickets_booked),
    total_price: Number(row.total_price).toFixed(2),
    status: row.status,
    created_at: toIsoTimestamp(row.created_at),
    updated_at: toIsoTimestamp(row.updated_at),
  };
};

const runInTransaction = async <T>(
  work: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const fetchBookingById = async (id: number): Promise<IBooking | null> => {
  const { rows } = await pool.query(
    "SELECT * FROM bookings WHERE id = $1 LIMIT 1",
    [id]
  );
  return rows[0] ? mapBookingRow(rows[0]) : null;
};

const fetchUserBookings = async (
  attendeeId: number
): Promise<IUserBookingItem[]> => {
  const { rows } = await pool.query(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return rows.map((row) => ({
    id: Number(row.id),
    event: {
      id: Number(row.event_id),
      title: row.event_title,
      date: toIsoTimestamp(row.event_date),
      location: row.event_location,
    },
    tickets_booked: Number(row.tickets_booked),
    total_price: Number(row.total_price).toFixed(2),
    status: row.status,
    created_at: toIsoTimestamp(row.created_at),
  }));
};

const executeBookingCreation = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: string
): Promise<IBooking> => {
  return runInTransaction(async (client) => {
    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [ticketsBooked, eventId]
    );

    const { rows } = await client.query(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'confirmed', NOW(), NOW())
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, totalPrice]
    );

    return mapBookingRow(rows[0]);
  });
};

const executeBookingCancellation = async (
  bookingId: number,
  eventId: number,
  ticketsBooked: number
): Promise<IBooking> => {
  return runInTransaction(async (client) => {
    const { rows } = await client.query(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *",
      [bookingId]
    );

    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [ticketsBooked, eventId]
    );

    return mapBookingRow(rows[0]);
  });
};

export const bookingRepository = {
  fetchBookingById,
  fetchUserBookings,
  executeBookingCreation,
  executeBookingCancellation,
};
