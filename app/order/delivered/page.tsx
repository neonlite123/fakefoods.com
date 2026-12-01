"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getRestaurantById } from "@/lib/data";
import { money } from "@/lib/format";
import { monthKey, useFakeFoods } from "@/lib/store";
import type { Feeling } from "@/lib/types";

export default function DeliveredPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const order = useFakeFoods((s) => s.order);
  const completeOrder = useFakeFoods((s) => s.completeOrder);
  const history = useFakeFoods((s) => s.history);
  const thisMonth = history.filter((e) => monthKey(e.at) === monthKey(Date.now()));
  const monthWon = thisMonth.reduce((sum, e) => sum + e.totalWon, 0);

  const [feeling, setFeeling] = useState<Feeling | null>(null);
  // hold on to the total for display after completeOrder clears the order
  const [orderTotal, setOrderTotal] = useState<number | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>("");

  useEffect(() => {
    if (mounted && !order && feeling === null) router.replace("/");
  }, [mounted, order, feeling, router]);

  if (!mounted || (!order && feeling === null)) return <div className="flex-1" />;

  const handleFeeling = (f: Feeling) => {
    if (order) {
      setOrderTotal(order.totalWon);
      setRestaurantName(getRestaurantById(order.restaurantId)?.name ?? "");
      completeOrder(f);
    }
    setFeeling(f);
  };

  // ---------- after check-in ----------
  if (feeling !== null) {
    return (
      <div className="flex-1">
        <main className="flex flex-col items-center px-6 pt-20 text-center pb-12">
          <span className="text-6xl animate-pop-in">
            {feeling === "better" ? "😌" : feeling === "still" ? "🫶" : "🍳"}
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight">
            {feeling === "better" && "그게 비결의 전부예요."}
            {feeling === "still" && "괜찮아요. 충동은 원래 좀 오래가요."}
            {feeling === "hungry" && "그럼 드세요! 진짜로요."}
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-500">
            {feeling === "better" &&
              "당기는 마음에 의식을 빠짐없이 치러 줬어요 — 구경하고, 주문하고, 기다리고 — 그리고 돈 한 푼 안 쓰고 지나갔어요."}
            {feeling === "still" &&
              "그래도 이번 충동을 처음부터 끝까지 버텨 냈고, 그건 분명 의미 있어요. 조금 지나서도 계속 아우성이면 언제든 또 주문하면 돼요 — 여긴 공짜니까요."}
            {feeling === "hungry" &&
              "이 앱은 '당김'을 위한 거지, 배고픔을 위한 게 아니에요. 몸이 정말 음식을 원한다면 제대로 된 식사를 하세요 — 앱도 필요 없고, 죄책감도 필요 없어요."}
          </p>

          {orderTotal !== null && (
            <div className="mt-8 w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-4 text-sm shadow-sm">
              <div className="flex items-center justify-between py-1 text-stone-600">
                <span>이번 주문 ({restaurantName})</span>
                <span className="font-semibold">{money(orderTotal)} 안 씀</span>
              </div>
              <div className="flex items-center justify-between border-t border-stone-100 pt-2 mt-1 text-stone-600">
                <span>이번 달 · 충동 {thisMonth.length}번</span>
                <span className="font-semibold">{money(monthWon)} 아낌</span>
              </div>
            </div>
          )}

          <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
            <Link
              href="/stats"
              className="rounded-2xl bg-stone-900 px-5 py-4 font-semibold text-white shadow-xl"
            >
              아낀 돈 보러 가기 →
            </Link>
            <Link
              href="/"
              className="rounded-2xl border border-stone-200 bg-white px-5 py-4 font-semibold text-stone-700"
            >
              다른 것도 주문하기 (여전히 가짜, 여전히 공짜)
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // ---------- the gentle reveal ----------
  return (
    <div className="flex-1">
      <main className="flex flex-col items-center px-6 pt-20 text-center pb-12">
        <div className="relative">
          <span className="text-7xl animate-pop-in">📦</span>
          <span className="absolute -right-4 -top-2 text-3xl animate-float-slow">✨</span>
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight animate-pop-in">
          배달 완료.
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-stone-600">
          그리고 여기서부터는 조용히 말할게요. 결제된 돈도, 문 앞에 놓인 음식도
          없어요. 그래도 처음부터 끝까지 다 해냈어요 — 둘러보고, 고르고, 주문하고,
          기다렸고, 결국 도착했죠.
        </p>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-stone-600">
          충동도 충분히 제 시간을 가졌어요.
        </p>

        <p className="mt-10 text-sm font-semibold text-stone-700">
          지금 기분은 어때요?
        </p>
        <div className="mt-4 flex w-full max-w-sm flex-col gap-3">
          <button
            onClick={() => handleFeeling("better")}
            className="rounded-2xl bg-stone-900 px-5 py-4 font-semibold text-white shadow-xl active:scale-[0.98] transition-transform"
          >
            😌 나아졌어요 — 이제 안 당겨요
          </button>
          <button
            onClick={() => handleFeeling("still")}
            className="rounded-2xl border border-stone-200 bg-white px-5 py-4 font-semibold text-stone-700 active:scale-[0.98] transition-transform"
          >
            😕 아직 조금 당겨요
          </button>
          <button
            onClick={() => handleFeeling("hungry")}
            className="rounded-2xl border border-stone-200 bg-white px-5 py-4 font-semibold text-stone-700 active:scale-[0.98] transition-transform"
          >
            🍽️ 사실 진짜 배고파요
          </button>
        </div>
      </main>
    </div>
  );
}
