export type OptionGroup = {
  id: string;
  title: string; // "사이즈", "추가 선택", "맵기"
  type: "single" | "multi";
  required?: boolean;
  options: { id: string; label: string; priceDeltaWon: number }[];
};

export type Dish = {
  id: string;
  name: string;
  description: string;
  basePriceWon: number; // integer KRW
  emoji: string; // placeholder art
  hue: number; // gradient hue for the card art
  popular?: boolean;
  optionGroups?: OptionGroup[];
};

export type MenuSection = {
  title: string; // "인기 메뉴", "메인", "음료"...
  items: Dish[];
};

export type Restaurant = {
  id: string;
  slug: string;
  name: string; // fictional
  cuisine: string;
  tagline: string;
  rating: number; // cosmetic
  ratingCount: number; // cosmetic
  deliveryMinutes: number; // real-time tracking window
  deliveryFeeWon: number; // cosmetic, integer KRW
  priceTier: 1 | 2 | 3;
  tags: string[]; // "요즘 인기", "야식", etc.
  emoji: string;
  hue: number;
  /** Position on the stylized city map (street intersections, 400×300 viewBox). */
  mapPos: { x: number; y: number };
  menu: MenuSection[];
};

export type CartLine = {
  lineId: string;
  restaurantId: string;
  dishId: string;
  quantity: number;
  selectedOptionIds: string[];
  unitPriceWon: number; // base + selected option deltas (KRW)
  note?: string;
};

export type TrackingStage =
  | "received"
  | "preparing"
  | "driver_assigned"
  | "picked_up"
  | "on_the_way"
  | "arriving"
  | "delivered";

export type Driver = {
  name: string;
  emoji: string;
  vehicle: string;
  rating: number;
};

export type Feeling = "better" | "still" | "hungry";

/** One completed simulated order — a craving ridden out. */
export type CravingEntry = {
  id: string;
  at: number; // completed timestamp (ms)
  restaurantId: string;
  restaurantName: string;
  totalWon: number;
  feeling: Feeling;
};

export type SimOrder = {
  id: string;
  restaurantId: string;
  lines: CartLine[];
  subtotalWon: number;
  deliveryFeeWon: number;
  serviceFeeWon: number;
  taxWon: number;
  tipWon: number;
  totalWon: number;
  placedAt: number; // local timestamp (ms)
  etaMinutes: number; // real-time delivery window
  driver: Driver;
  address: string;
};
