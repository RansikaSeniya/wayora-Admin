export type PetType = "cat" | "dog";

export type OrderStatus =
  | "pending"
  | "packed"
  | "chilled_transit"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type InquiryStatus = "received" | "in_progress" | "resolved";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "Super Admin" | "Nutrition Ops" | "Kitchen Manager";
  avatarInitials: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  recipe_id: number | null;
  recipe_name: string;
  category: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  image: string | null;
}

export interface Order {
  id: number;
  user_id: number | null;
  order_number: string;
  parent_name: string;
  email: string | null;
  pet_name: string;
  pet_type: PetType;
  phone: string;
  address: string;
  instructions: string | null;
  delivery_day: string;
  delivery_slot: string | null;
  frequency: "subscription" | "one_time";
  payment_method: "card" | "cod" | "apple_pay";
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  status: OrderStatus;
  chilled_temp: string;
  created_at: string;
  items: OrderItem[];
}

export interface Recipe {
  id: number;
  slug: string;
  name: string;
  category: "Cats" | "Dogs" | "Kittens & Puppies";
  pet_type: PetType;
  badge: string | null;
  protein: string;
  moisture: string;
  calories: string;
  price: number;
  rating: string;
  reviews_count: number;
  superfoods: string[];
  image: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface MealPlan {
  id: number;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  pet_name: string;
  pet_type: PetType;
  age_bracket: "kitten_puppy" | "adult" | "senior";
  weight_kg: number;
  activity_level: "calm" | "playful" | "athletic";
  health_goals: string[];
  daily_calories: number;
  daily_pouches: number;
  monthly_pouches: number;
  primary_recipe: string;
  secondary_recipe: string | null;
  monthly_price: number;
  is_paused: boolean;
  created_at: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  pet_name: string | null;
  pet_type: PetType;
  email_verified_at: string | null;
  created_at: string;
  orders_count: number;
  total_spent: number;
  active_plans_count: number;
}

export interface Review {
  id: number;
  user_id: number | null;
  recipe_id: number | null;
  recipe_name: string | null;
  author_name: string;
  pet_label: string;
  pet_type: PetType;
  rating: number;
  highlight: string | null;
  quote: string;
  avatar: string | null;
  is_approved: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  user_id: number | null;
  reference_code: string;
  name: string;
  email: string;
  pet_name: string | null;
  pet_type: PetType;
  topic: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface KitchenSettings {
  storeName: string;
  supportEmail: string;
  targetColdChainTemp: string;
  maxSafeTemp: string;
  freeShippingThreshold: number;
  subscriptionDiscountPct: number;
  autoApproveFiveStarReviews: boolean;
  apiMode: "demo" | "live";
}
