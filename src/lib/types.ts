export type UserRole = "student" | "admin";

export interface Student {
  id: string;
  phone: string;
  name?: string;
  hostel: string;
  roomNo: string;
  profilePhoto?: string | null; // Base64 data URL or remote URL when connected to storage
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = "inactive" | "active";

export interface ParcelOrder {
  id: string;
  requesterId: string;
  parcelName: string;
  tentativeDate: string; // YYYY-MM-DD
  courierProvider: string;
  deliveryAddress: string; // Defaults to "<Hostel>, Room <roomNo>"
  basePrice: number; // Standard delivery fee in INR
  priorityTip: number; // Extra amount added to prioritize the order
  totalPrice: number; // basePrice + priorityTip
  status: OrderStatus;
  activatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OtpRecord {
  phone: string;
  code: string;
  expiresAt: string;
  attempts: number;
}

export interface CreateStudentInput {
  phone: string;
  name?: string;
  hostel: string;
  roomNo: string;
  profilePhoto?: string | null;
}

export interface CreateOrderInput {
  requesterId: string;
  parcelName: string;
  tentativeDate: string;
  courierProvider: string;
  deliveryAddress: string;
  basePrice: number;
  priorityTip: number;
}

export interface UpdateOrderInput {
  parcelName?: string;
  tentativeDate?: string;
  courierProvider?: string;
  deliveryAddress?: string;
  basePrice?: number;
  priorityTip?: number;
}
