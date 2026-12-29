"use client";

import { useState, type FormEvent } from "react";
import {
  COURIER_PROVIDERS,
  DEFAULT_BASE_DELIVERY_FEE,
  MAX_PRIORITY_TIP,
} from "@/lib/constants";
import type { ParcelOrder, Student } from "@/lib/types";

interface RequestOrderClientProps {
  user: Student;
  initialOrders: ParcelOrder[];
}

const QUICK_TIPS = [0, 10, 20, 30, 50];

export function RequestOrderClient({
  user,
  initialOrders,
}: RequestOrderClientProps) {
  const defaultAddress = `${user.hostel}, Room ${user.roomNo}`;

  const [orders, setOrders] = useState<ParcelOrder[]>(initialOrders);

  // Create / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ParcelOrder | null>(null);

  const [parcelName, setParcelName] = useState("");
  const [tentativeDate, setTentativeDate] = useState("");
  const [courierProvider, setCourierProvider] = useState<string>(
    COURIER_PROVIDERS[0]
  );
  const [customCourier, setCustomCourier] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddress);
  const [priorityTip, setPriorityTip] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Activation confirmation modal state
  const [orderToActivate, setOrderToActivate] = useState<ParcelOrder | null>(
    null
  );
  const [activating, setActivating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function openCreateModal() {
    setEditingOrder(null);
    setParcelName("");
    setTentativeDate(new Date().toISOString().split("T")[0]);
    setCourierProvider(COURIER_PROVIDERS[0]);
    setCustomCourier("");
    setDeliveryAddress(defaultAddress);
    setPriorityTip(0);
    setFormError(null);
    setIsFormOpen(true);
  }

  function openEditModal(order: ParcelOrder) {
    if (order.status === "active") return;
    setEditingOrder(order);
    setParcelName(order.parcelName);
    setTentativeDate(order.tentativeDate);

    const isKnownCourier = (COURIER_PROVIDERS as readonly string[]).includes(
      order.courierProvider
    );
    if (isKnownCourier) {
      setCourierProvider(order.courierProvider);
      setCustomCourier("");
    } else {
      setCourierProvider("Other");
      setCustomCourier(order.courierProvider);
    }

    setDeliveryAddress(order.deliveryAddress);
    setPriorityTip(order.priorityTip);
    setFormError(null);
    setIsFormOpen(true);
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    const resolvedCourier =
      courierProvider === "Other" && customCourier.trim()
        ? customCourier.trim()
        : courierProvider;

    try {
      if (editingOrder) {
        const res = await fetch(`/api/orders/${editingOrder.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            parcelName,
            tentativeDate,
            courierProvider: resolvedCourier,
            deliveryAddress,
            priorityTip,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Could not update order.");
          return;
        }
        setOrders((prev) =>
          prev.map((o) => (o.id === data.order.id ? data.order : o))
        );
      } else {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            parcelName,
            tentativeDate,
            courierProvider: resolvedCourier,
            deliveryAddress,
            priorityTip,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Could not create order.");
          return;
        }
        setOrders((prev) => [data.order, ...prev]);
      }

      setIsFormOpen(false);
    } catch {
      setFormError("Network error while saving order.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmActivate() {
    if (!orderToActivate) return;
    setActivating(true);
    setActionError(null);

    try {
      const res = await fetch(`/api/orders/${orderToActivate.id}/activate`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Could not activate order.");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      setOrderToActivate(null);
    } catch {
      setActionError("Network error while activating order.");
    } finally {
      setActivating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header + Create Button */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Request Parcel Delivery
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create a delivery request from the Main Gate to{" "}
            <span className="font-medium text-slate-800">{defaultAddress}</span>
            . New orders start as{" "}
            <span className="font-semibold text-amber-700">Inactive</span> until
            you confirm activation.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <span className="text-base leading-none">+</span>
          Create Order
        </button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {/* Orders List (Displayed below the Create button) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">
            Your Parcel Orders ({orders.length})
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No parcel orders yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Create Order&rdquo; above to add your first parcel.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {orders.map((order) => {
              const isActive = order.status === "active";
              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900">
                        {order.parcelName}
                      </h3>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          Active · Locked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                          Inactive
                        </span>
                      )}
                      {order.priorityTip > 0 && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                          Priority +₹{order.priorityTip}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong className="font-medium text-slate-800">
                          Courier:
                        </strong>{" "}
                        {order.courierProvider}
                      </span>
                      <span>
                        <strong className="font-medium text-slate-800">
                          Tentative Date:
                        </strong>{" "}
                        {order.tentativeDate}
                      </span>
                      <span>
                        <strong className="font-medium text-slate-800">
                          Deliver To:
                        </strong>{" "}
                        {order.deliveryAddress}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500">
                      Freelancer Pay:{" "}
                      <span className="font-semibold text-slate-900">
                        ₹{order.totalPrice}
                      </span>{" "}
                      (₹{order.basePrice} base + ₹{order.priorityTip} priority
                      tip)
                    </div>
                  </div>

                  {/* Actions: Inactive -> Activate button, and Edit button (disabled once active) */}
                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(order)}
                      disabled={isActive}
                      title={
                        isActive
                          ? "Editing is disabled after activation"
                          : "Edit parcel details"
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {isActive ? "Edit Locked" : "Edit"}
                    </button>

                    {!isActive ? (
                      <button
                        type="button"
                        onClick={() => setOrderToActivate(order)}
                        className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-600"
                      >
                        Inactive · Activate
                      </button>
                    ) : (
                      <span className="rounded-xl bg-emerald-600/10 px-4 py-2 text-xs font-semibold text-emerald-700">
                        Activated
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Create / Edit Parcel Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingOrder ? "Edit Parcel Details" : "Create Parcel Order"}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="parcel-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Parcel Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="parcel-name"
                  type="text"
                  required
                  placeholder="e.g. Amazon Headphones / Books"
                  value={parcelName}
                  onChange={(e) => setParcelName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tentative-date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Tentative Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="tentative-date"
                    type="date"
                    required
                    value={tentativeDate}
                    onChange={(e) => setTentativeDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="courier-provider"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Courier Provider <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="courier-provider"
                    value={courierProvider}
                    onChange={(e) => setCourierProvider(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    {COURIER_PROVIDERS.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {courierProvider === "Other" && (
                <div>
                  <label
                    htmlFor="custom-courier"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Specify Courier Name
                  </label>
                  <input
                    id="custom-courier"
                    type="text"
                    required
                    placeholder="e.g. FedEx / Local Courier"
                    value={customCourier}
                    onChange={(e) => setCustomCourier(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="delivery-address"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Delivery Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="delivery-address"
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Pre-filled from your registered hostel &amp; room number.
                </p>
              </div>

              {/* Priority Price Booster */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="priority-tip"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Priority Boost for Freelancer
                  </label>
                  <span className="text-sm font-bold text-indigo-700">
                    Total: ₹{DEFAULT_BASE_DELIVERY_FEE + priorityTip}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Base fee is ₹{DEFAULT_BASE_DELIVERY_FEE}. Increase the price
                  to get faster pickup priority.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_TIPS.map((tip) => (
                    <button
                      key={tip}
                      type="button"
                      onClick={() => setPriorityTip(tip)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        priorityTip === tip
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {tip === 0 ? "Standard (₹0)" : `+₹${tip}`}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <input
                    id="priority-tip"
                    type="range"
                    min={0}
                    max={MAX_PRIORITY_TIP}
                    step={5}
                    value={priorityTip}
                    onChange={(e) => setPriorityTip(Number(e.target.value))}
                    className="flex-1 accent-indigo-600"
                  />
                  <span className="w-16 text-right font-mono text-xs font-semibold text-slate-700">
                    +₹{priorityTip}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingOrder
                      ? "Save Changes"
                      : "Submit Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Irreversible Activation Confirmation Modal */}
      {orderToActivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Confirm Order Activation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You are about to activate{" "}
              <strong className="text-slate-900">
                {orderToActivate.parcelName}
              </strong>{" "}
              (Pay: ₹{orderToActivate.totalPrice}).
            </p>
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <strong>Important:</strong> Once activated, this order{" "}
              <strong>cannot be made inactive again</strong>, and{" "}
              <strong>editing parcel details will be permanently locked</strong>.
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={activating}
                onClick={() => setOrderToActivate(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={activating}
                onClick={handleConfirmActivate}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {activating ? "Activating..." : "Confirm & Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
