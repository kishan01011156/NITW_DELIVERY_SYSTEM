import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type { DatabaseAdapter } from "@/lib/db/interface";
import type {
  CreateOrderInput,
  CreateStudentInput,
  OtpRecord,
  ParcelOrder,
  Student,
  UpdateOrderInput,
} from "@/lib/types";

interface FileSchema {
  students: Student[];
  orders: ParcelOrder[];
  otps: OtpRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const EMPTY_DB: FileSchema = {
  students: [],
  orders: [],
  otps: [],
};

// Simple in-process write queue to avoid race conditions on concurrent requests
let writeQueue: Promise<void> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function readStore(): Promise<FileSchema> {
  try {
    const raw = await readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<FileSchema>;
    return {
      students: Array.isArray(parsed.students) ? parsed.students : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      otps: Array.isArray(parsed.otps) ? parsed.otps : [],
    };
  } catch {
    return { ...EMPTY_DB, students: [], orders: [], otps: [] };
  }
}

async function writeStore(data: FileSchema): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

export class FileDatabaseAdapter implements DatabaseAdapter {
  async findStudentById(id: string): Promise<Student | null> {
    const store = await readStore();
    return store.students.find((s) => s.id === id) ?? null;
  }

  async findStudentByPhone(phone: string): Promise<Student | null> {
    const store = await readStore();
    return store.students.find((s) => s.phone === phone) ?? null;
  }

  async createStudent(input: CreateStudentInput): Promise<Student> {
    return withLock(async () => {
      const store = await readStore();
      const existing = store.students.find((s) => s.phone === input.phone);
      if (existing) {
        throw new Error("PHONE_ALREADY_REGISTERED");
      }

      const now = new Date().toISOString();
      const student: Student = {
        id: crypto.randomUUID(),
        phone: input.phone,
        name: input.name?.trim() || undefined,
        hostel: input.hostel.trim(),
        roomNo: input.roomNo.trim(),
        profilePhoto: input.profilePhoto ?? null,
        role: "student",
        createdAt: now,
        updatedAt: now,
      };

      store.students.push(student);
      await writeStore(store);
      return student;
    });
  }

  async saveOtp(record: OtpRecord): Promise<void> {
    return withLock(async () => {
      const store = await readStore();
      store.otps = store.otps.filter((o) => o.phone !== record.phone);
      store.otps.push(record);
      await writeStore(store);
    });
  }

  async getOtp(phone: string): Promise<OtpRecord | null> {
    const store = await readStore();
    return store.otps.find((o) => o.phone === phone) ?? null;
  }

  async incrementOtpAttempts(phone: string): Promise<void> {
    return withLock(async () => {
      const store = await readStore();
      const target = store.otps.find((o) => o.phone === phone);
      if (target) {
        target.attempts += 1;
        await writeStore(store);
      }
    });
  }

  async deleteOtp(phone: string): Promise<void> {
    return withLock(async () => {
      const store = await readStore();
      store.otps = store.otps.filter((o) => o.phone !== phone);
      await writeStore(store);
    });
  }

  async listOrdersByRequester(requesterId: string): Promise<ParcelOrder[]> {
    const store = await readStore();
    return store.orders
      .filter((o) => o.requesterId === requesterId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findOrderById(id: string): Promise<ParcelOrder | null> {
    const store = await readStore();
    return store.orders.find((o) => o.id === id) ?? null;
  }

  async createOrder(input: CreateOrderInput): Promise<ParcelOrder> {
    return withLock(async () => {
      const store = await readStore();
      const now = new Date().toISOString();
      const order: ParcelOrder = {
        id: crypto.randomUUID(),
        requesterId: input.requesterId,
        parcelName: input.parcelName.trim(),
        tentativeDate: input.tentativeDate,
        courierProvider: input.courierProvider.trim(),
        deliveryAddress: input.deliveryAddress.trim(),
        basePrice: input.basePrice,
        priorityTip: input.priorityTip,
        totalPrice: input.basePrice + input.priorityTip,
        status: "inactive",
        activatedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      store.orders.push(order);
      await writeStore(store);
      return order;
    });
  }

  async updateOrder(
    id: string,
    input: UpdateOrderInput
  ): Promise<ParcelOrder | null> {
    return withLock(async () => {
      const store = await readStore();
      const idx = store.orders.findIndex((o) => o.id === id);
      if (idx === -1) return null;

      const current = store.orders[idx];
      if (current.status === "active") {
        throw new Error("ORDER_ALREADY_ACTIVE");
      }

      const nextBase = input.basePrice ?? current.basePrice;
      const nextTip = input.priorityTip ?? current.priorityTip;

      const updated: ParcelOrder = {
        ...current,
        parcelName: input.parcelName?.trim() ?? current.parcelName,
        tentativeDate: input.tentativeDate ?? current.tentativeDate,
        courierProvider:
          input.courierProvider?.trim() ?? current.courierProvider,
        deliveryAddress:
          input.deliveryAddress?.trim() ?? current.deliveryAddress,
        basePrice: nextBase,
        priorityTip: nextTip,
        totalPrice: nextBase + nextTip,
        updatedAt: new Date().toISOString(),
      };

      store.orders[idx] = updated;
      await writeStore(store);
      return updated;
    });
  }

  async activateOrder(id: string): Promise<ParcelOrder | null> {
    return withLock(async () => {
      const store = await readStore();
      const idx = store.orders.findIndex((o) => o.id === id);
      if (idx === -1) return null;

      const current = store.orders[idx];
      if (current.status === "active") {
        return current;
      }

      const now = new Date().toISOString();
      const updated: ParcelOrder = {
        ...current,
        status: "active",
        activatedAt: now,
        updatedAt: now,
      };

      store.orders[idx] = updated;
      await writeStore(store);
      return updated;
    });
  }
}
