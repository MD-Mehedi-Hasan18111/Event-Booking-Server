export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface ICreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export interface IUserBookingItem {
  id: number;
  event: {
    id: number;
    title: string;
    date: string | Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: string | Date;
}
