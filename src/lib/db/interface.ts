import type {
  CreateOrderInput,
  CreateStudentInput,
  OtpRecord,
  ParcelOrder,
  Student,
  UpdateOrderInput,
} from "@/lib/types";

/**
 * DatabaseAdapter defines all persistence operations.
 * Swap FileDatabaseAdapter in src/lib/db/index.ts with a Postgres/Prisma/Supabase/MongoDB
 * implementation without changing any API routes or UI components.
 */
export interface DatabaseAdapter {
  // Students / Users
  findStudentById(id: string): Promise<Student | null>;
  findStudentByPhone(phone: string): Promise<Student | null>;
  createStudent(input: CreateStudentInput): Promise<Student>;

  // OTP Verification
  saveOtp(record: OtpRecord): Promise<void>;
  getOtp(phone: string): Promise<OtpRecord | null>;
  incrementOtpAttempts(phone: string): Promise<void>;
  deleteOtp(phone: string): Promise<void>;

  // Parcel Orders
  listOrdersByRequester(requesterId: string): Promise<ParcelOrder[]>;
  findOrderById(id: string): Promise<ParcelOrder | null>;
  createOrder(input: CreateOrderInput): Promise<ParcelOrder>;
  updateOrder(id: string, input: UpdateOrderInput): Promise<ParcelOrder | null>;
  activateOrder(id: string): Promise<ParcelOrder | null>;
}
