export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: string | Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface ICreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface IUpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface IEventWithOrganizer extends IEvent {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}
