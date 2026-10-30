export type Trip = {
  id: string;
  title: string;
  destination: string;
  start_date: string | null;
  end_date: string | null;
  itinerary: string | null;
  inclusions: string | null;
  exclusions: string | null;
  boarding_point: string | null;
  boarding_time: string | null;
  rules: string | null;
  price_per_seat: number;
  capacity: number;
  cover_image_path: string | null;
  status: string;
};

export type BookingView = {
  reference: string;
  status: 'confirmed' | 'paid' | 'cancelled';
  booker_name: string;
  seats_used: number;
  infant_count: number;
  headcount: number;
  amount_due: number;
  trip_title: string;
  destination: string;
  start_date: string | null;
  end_date: string | null;
  boarding_point: string | null;
  boarding_time: string | null;
  group_link: string | null;
  participants: { name: string; age: number; needs_seat: boolean }[];
};

export type AdminTrip = Trip & { whatsapp_group_link: string | null };

export type AdminBooking = {
  id: string;
  reference: string;
  booker_name: string;
  place: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  status: 'confirmed' | 'paid' | 'cancelled';
  cancel_reason: 'unpaid' | 'member_cancelled' | null;
  seats_used: number;
  infant_count: number;
  headcount: number;
  amount_due: number;
  paid_amount: number | null;
  paid_date: string | null;
  receipt_number: string | null;
  source: 'online' | 'secretary';
  created_at: string;
  participants: { name: string; age: number; needs_seat: boolean; is_main: boolean; sort_order: number }[];
};

export type ReviewsData = {
  count: number;
  average: number | null;
  reviews: { name: string; rating: number; comment: string | null; trip_title: string }[];
};

export type ReviewState = {
  cancelled: boolean;
  completed: boolean;
  reviewed: boolean;
  can_review: boolean;
  rating: number | null;
  comment: string | null;
};