import Link from "next/link";

export default function Home() {
  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border-2 border-zinc-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-8 shadow-lg">
        <h1 className="text-4xl font-black tracking-tight text-zinc-900">
          第三屆雷丁小學雞問題大賽
          </h1>
        <p className="mt-3 text-lg text-zinc-700">
          參賽者選擇類別和難度，系統隨機出題。不同難度對應不同分數（小一 10 分至小六 60 分）。
        </p>
        <p className="mt-2 text-sm text-zinc-600">
          提示：比賽頁建議用瀏覽器全螢幕（F11）投影。
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard"
          className="rounded-2xl border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 transition-all hover:shadow-lg hover:scale-105"
        >
          <div className="text-2xl font-black text-blue-900">選題</div>
          <div className="mt-2 text-zinc-700">搶答題模式、計分板、計分紀錄、撤銷、顯示答案。</div>
        </Link>
        <Link
          href="/person-quiz"
          className="rounded-2xl border-2 border-fuchsia-300 bg-gradient-to-br from-fuchsia-50 to-pink-50 p-6 transition-all hover:shadow-lg hover:scale-105"
        >
          <div className="text-2xl font-black text-fuchsia-900">人物問答</div>
          <div className="mt-2 text-zinc-700">限時1分鐘，點擊切換人物圖片。</div>
        </Link>
        <Link
          href="/music-quiz"
          className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 transition-all hover:shadow-lg hover:scale-105"
        >
          <div className="text-2xl font-black text-emerald-900">音樂問答</div>
          <div className="mt-2 text-zinc-700">播放1秒/5秒/全首，搶答模式。</div>
        </Link>
        <Link
          href="/bank"
          className="rounded-2xl border-2 border-zinc-200 bg-white p-6 transition-all hover:shadow-lg hover:scale-105"
        >
          <div className="text-2xl font-black">題庫管理</div>
          <div className="mt-2 text-zinc-600">新增/編輯/刪除、搜尋/篩選/排序、JSON 匯入匯出。</div>
        </Link>
        <Link
          href="/settings"
          className="rounded-2xl border-2 border-zinc-200 bg-white p-6 transition-all hover:shadow-lg hover:scale-105"
        >
          <div className="text-2xl font-black">設定</div>
          <div className="mt-2 text-zinc-600">隊名、負分開關、全量匯入匯出。</div>
        </Link>
      </section>
    </div>
  );
}
