"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, CravingEntry, Dish, Feeling, SimOrder } from "./types";
import { DRIVERS, getRestaurantById } from "./data";

// Money is integer won (KRW). Fee model (all cosmetic — nothing is ever charged)
const SERVICE_FEE_RATE = 0.1;
const SERVICE_FEE_CAP_WON = 6700; // was $5.00 at 1 USD = 1,340 KRW
const TAX_RATE = 0.08875;

/** Round a computed won amount to the nearest 100원, like every menu price. */
function roundWon(won: number): number {
  return Math.round(won / 100) * 100;
}

/** Legacy US cents → won at 1 USD = 1,340 KRW, rounded to the nearest 100원. */
function centsToWon(cents: number): number {
  return Math.round((cents * 134) / 1000) * 100;
}

export function computeUnitPrice(dish: Dish, selectedOptionIds: string[]): number {
  let price = dish.basePriceWon;
  for (const group of dish.optionGroups ?? []) {
    for (const opt of group.options) {
      if (selectedOptionIds.includes(opt.id)) price += opt.priceDeltaWon;
    }
  }
  return price;
}

export function optionLabels(dish: Dish, selectedOptionIds: string[]): string[] {
  const labels: string[] = [];
  for (const group of dish.optionGroups ?? []) {
    for (const opt of group.options) {
      if (selectedOptionIds.includes(opt.id) && opt.priceDeltaWon >= 0)
        labels.push(opt.label);
    }
  }
  return labels;
}

type Totals = {
  subtotalWon: number;
  deliveryFeeWon: number;
  serviceFeeWon: number;
  taxWon: number;
  tipWon: number;
  totalWon: number;
};

type FakeFoodsState = {
  // cart (single restaurant at a time, like real delivery apps)
  cartRestaurantId: string | null;
  lines: CartLine[];
  tipPercent: number; // 0 | 10 | 15 | 20 | 25
  // active simulated order
  order: SimOrder | null;
  // every craving ridden out (it all stays on this device)
  history: CravingEntry[];

  addLine: (line: Omit<CartLine, "lineId">) => "added" | "different-restaurant";
  clearCartAndAdd: (line: Omit<CartLine, "lineId">) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  setTipPercent: (pct: number) => void;
  totals: () => Totals;
  placeOrder: (address: string) => SimOrder;
  completeOrder: (feeling: Feeling) => void;
};

/** A history entry as persisted before v2, when money was in US cents. */
type LegacyCravingEntry = Omit<CravingEntry, "totalWon"> & { totalCents?: number };

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export const useFakeFoods = create<FakeFoodsState>()(
  persist(
    (set, get) => ({
      cartRestaurantId: null,
      lines: [],
      tipPercent: 15,
      order: null,
      history: [],

      addLine: (line) => {
        const { cartRestaurantId, lines } = get();
        if (cartRestaurantId && cartRestaurantId !== line.restaurantId && lines.length > 0) {
          return "different-restaurant";
        }
        set({
          cartRestaurantId: line.restaurantId,
          lines: [...lines, { ...line, lineId: makeId("ln") }],
        });
        return "added";
      },

      clearCartAndAdd: (line) => {
        set({
          cartRestaurantId: line.restaurantId,
          lines: [{ ...line, lineId: makeId("ln") }],
        });
      },

      updateQuantity: (lineId, quantity) => {
        if (quantity <= 0) {
          get().removeLine(lineId);
          return;
        }
        set({
          lines: get().lines.map((l) =>
            l.lineId === lineId ? { ...l, quantity } : l
          ),
        });
      },

      removeLine: (lineId) => {
        const lines = get().lines.filter((l) => l.lineId !== lineId);
        set({ lines, cartRestaurantId: lines.length ? get().cartRestaurantId : null });
      },

      setTipPercent: (pct) => set({ tipPercent: pct }),

      totals: () => {
        const { lines, tipPercent, cartRestaurantId } = get();
        const subtotalWon = lines.reduce(
          (sum, l) => sum + l.unitPriceWon * l.quantity,
          0
        );
        const restaurant = cartRestaurantId
          ? getRestaurantById(cartRestaurantId)
          : undefined;
        const deliveryFeeWon = lines.length ? restaurant?.deliveryFeeWon ?? 0 : 0;
        const serviceFeeWon = lines.length
          ? Math.min(roundWon(subtotalWon * SERVICE_FEE_RATE), SERVICE_FEE_CAP_WON)
          : 0;
        const taxWon = roundWon(subtotalWon * TAX_RATE);
        const tipWon = roundWon((subtotalWon * tipPercent) / 100);
        // total is the sum of the rounded lines, so it always matches what's shown
        return {
          subtotalWon,
          deliveryFeeWon,
          serviceFeeWon,
          taxWon,
          tipWon,
          totalWon: subtotalWon + deliveryFeeWon + serviceFeeWon + taxWon + tipWon,
        };
      },

      placeOrder: (address) => {
        const { lines, cartRestaurantId } = get();
        const totals = get().totals();
        const restaurant = getRestaurantById(cartRestaurantId!);
        const driver = DRIVERS[Math.floor(Math.random() * DRIVERS.length)];
        const order: SimOrder = {
          id: makeId("ff").toUpperCase(),
          restaurantId: cartRestaurantId!,
          lines,
          ...totals,
          placedAt: Date.now(),
          etaMinutes: restaurant?.deliveryMinutes ?? 20,
          driver,
          address: address.trim() || "집",
        };
        set({ order, lines: [], cartRestaurantId: null });
        return order;
      },

      completeOrder: (feeling) => {
        const { order, history } = get();
        if (!order) return;
        const entry: CravingEntry = {
          id: makeId("cv"),
          at: Date.now(),
          restaurantId: order.restaurantId,
          restaurantName: getRestaurantById(order.restaurantId)?.name ?? "알 수 없는 가게",
          totalWon: order.totalWon,
          feeling,
        };
        set({ order: null, history: [...history, entry] });
      },
    }),
    {
      name: "fakefoods",
      // v2: money is stored in integer won (v1 and earlier used US cents)
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as Record<string, unknown>;
        if (version < 1) {
          // v0 kept plain counters; fold them into a single synthetic entry
          const cents = (state.centsNotSpent as number) ?? 0;
          const history: LegacyCravingEntry[] = [];
          if (cents > 0) {
            history.push({
              id: "cv-legacy",
              at: Date.now(),
              restaurantId: "",
              restaurantName: "이전 기록",
              totalCents: cents,
              feeling: "better",
            });
          }
          state.history = history;
          delete state.ordersRidden;
          delete state.centsNotSpent;
        }
        if (version < 2) {
          // v1 amounts are US cents: convert saved history to won (with Korean
          // restaurant names), and drop the cart and any in-flight order, whose
          // cent prices can't be reused as won.
          const history = (state.history as LegacyCravingEntry[] | undefined) ?? [];
          state.history = history.map(
            ({ totalCents, ...entry }): CravingEntry => ({
              ...entry,
              restaurantName:
                getRestaurantById(entry.restaurantId)?.name ??
                (entry.id === "cv-legacy" ? "이전 기록" : entry.restaurantName),
              totalWon: centsToWon(totalCents ?? 0),
            })
          );
          state.lines = [];
          state.cartRestaurantId = null;
          state.order = null;
        }
        return state;
      },
    }
  )
);

// Derived helpers ---------------------------------------------------------------

export function monthKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026년 7월" */
export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("ko-KR", {
    month: "long",
    year: "numeric",
  });
}

/** "7월" — month only, for headings and chart axis labels. */
export function monthShortLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("ko-KR", { month: "long" });
}

export function groupByMonth(history: CravingEntry[]): Map<string, CravingEntry[]> {
  const map = new Map<string, CravingEntry[]>();
  for (const e of [...history].sort((a, b) => b.at - a.at)) {
    const key = monthKey(e.at);
    map.set(key, [...(map.get(key) ?? []), e]);
  }
  return map;
}
