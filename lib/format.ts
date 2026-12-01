/** Formats an integer won amount Korean-style, e.g. 20100 → "20,100원". */
export function money(won: number): string {
  return `${won.toLocaleString("ko-KR")}원`;
}

export function priceTier(tier: 1 | 2 | 3): string {
  return "₩".repeat(tier);
}
