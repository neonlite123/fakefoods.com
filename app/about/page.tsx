import Link from "next/link";
import { Header } from "@/components/Header";

export const metadata = {
  title: "소개 — FakeFoods",
};

export default function AboutPage() {
  return (
    <div className="flex-1 pb-16">
      <Header back="/" />
      <main className="px-5">
        <h1 className="mt-8 text-2xl font-bold tracking-tight">
          이건 전부 진짜가 아니에요. 그게 핵심이에요.
        </h1>

        <div className="mt-5 flex flex-col gap-4 text-[15px] leading-relaxed text-stone-600">
          <p>
            FakeFoods는 <strong>음식 배달을 흉내 낸 시뮬레이션</strong>이에요. 가게는
            모두 가상이고, 결제는 연극일 뿐이에요. 돈은 절대 빠져나가지 않고, 문 앞에
            뭔가 도착하는 일도 없어요.
          </p>
          <p>
            이 앱이 있는 이유는 하나예요. 배달 음식을 시키고 싶은 충동이 꼭 배고픔
            때문은 아닐 때가 있거든요. 심심해서, 스트레스 때문에, 습관처럼, 혹은 유난히
            긴 밤이라서요. 그리고 그 충동이 원하는 건 <em>의식</em>이에요 — 메뉴를
            구경하고, 주문을 꾸리고, 작은 라이더 아이콘이 지도 위를 기어가는 걸 지켜보는
            것.
          </p>
          <p>
            그래서 그 의식을 처음부터 끝까지 다 하게 해 드려요. 가게를 고르고, 옵션을
            고르고, 음료도 추가하고, 상상 속 라이더에게 팁도 주고, &quot;결제&quot;하고,
            실시간으로 배달을 따라가 보세요 — 진짜 충동은 90초 만에 사라지지 않으니까,
            저희 배달 추적도 90초 만에 끝나지 않아요.
          </p>
          <p>
            &quot;도착&quot;했을 때, 쓴 돈도 먹은 것도 없을 거예요. 그리고 — 바라건대 —
            그사이 당기던 마음도 한결 느슨해져 있을 거예요.
          </p>
        </div>

        <div className="mt-8 rounded-2xl bg-white border border-stone-200 p-5 text-sm leading-relaxed text-stone-600 shadow-sm">
          <h2 className="font-bold text-stone-800">작은 글씨, 쉽게 풀어서</h2>
          <ul className="mt-3 flex flex-col gap-2 list-disc pl-4">
            <li>결제는 절대 처리되지 않아요. 청구할 것 자체가 없어요.</li>
            <li>모든 기록은 내 기기에만 남아요. 계정도, 추적도, 서버도 없어요.</li>
            <li>
              이건 습관을 돕는 도구일 뿐, 의료 서비스가 아니에요. 섭식장애나 불안,
              그 밖의 어떤 것도 치료하지 않아요 — 힘들다면 꼭 전문가에게 도움을
              요청하세요.
            </li>
            <li>
              진짜 배고픈 거라면, 이 앱을 닫고 진짜 음식을 드세요. 배고픔은 머리를
              써서 이겨 내야 할 충동이 아니에요.
            </li>
          </ul>
        </div>

        <Link
          href="/"
          className="mt-8 block w-full rounded-2xl bg-orange-600 px-5 py-4 text-center font-semibold text-white shadow-xl shadow-orange-600/25"
        >
          좋아요 — 뭐 하나 가짜로 주문해 볼게요
        </Link>
      </main>
    </div>
  );
}
