"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import type { Question, QuestionCategory } from "@/types/question";
import { QuestionForm } from "@/components/QuestionForm";
import { ImportExport } from "@/components/ImportExport";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

type SortField = "createdAt" | "updatedAt";
type SortOrder = "asc" | "desc";
type TabType = "general" | "person" | "music";

export default function BankPage() {
  const { data, deleteQuestion, upsertQuestion } = useAppData();
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<TabType>("general");
  const [search, setSearch] = React.useState("");
  const [enabledFilter, setEnabledFilter] = React.useState<"ALL" | "YES" | "NO">("ALL");
  const [sortField, setSortField] = React.useState<SortField>("updatedAt");
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("desc");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [showForm, setShowForm] = React.useState(false);
  const formRef = React.useRef<HTMLDivElement>(null);

  // 根據 Tab 過濾題目
  const baseFiltered = React.useMemo(() => {
    let result = [...data.questions];

    // 根據 Tab 過濾
    if (activeTab === "person") {
      result = result.filter((q) => q.category === "人物問答");
    } else if (activeTab === "music") {
      result = result.filter((q) => q.category === "音樂問答");
    } else {
      // general tab: 排除人物問答和音樂問答
      result = result.filter((q) => q.category !== "人物問答" && q.category !== "音樂問答");
    }

    return result;
  }, [data.questions, activeTab]);

  const filtered = React.useMemo(() => {
    let result = [...baseFiltered];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (item) =>
          (item.question?.toLowerCase().includes(q) || false) ||
          item.answer.toLowerCase().includes(q) ||
          item.explanation?.toLowerCase().includes(q)
      );
    }

    if (enabledFilter === "YES") {
      result = result.filter((item) => item.enabled);
    } else if (enabledFilter === "NO") {
      result = result.filter((item) => !item.enabled);
    }

    result.sort((a, b) => {
      let aVal: string | number | undefined;
      let bVal: string | number | undefined;

      if (sortField === "createdAt" || sortField === "updatedAt") {
        aVal = a[sortField];
        bVal = b[sortField];
      } else {
        aVal = a[sortField];
        bVal = b[sortField];
      }

      // 處理 undefined 值（例如沒有難度的題目）
      if (aVal === undefined && bVal === undefined) return 0;
      if (aVal === undefined) return sortOrder === "asc" ? 1 : -1; // undefined 排在最後
      if (bVal === undefined) return sortOrder === "asc" ? -1 : 1;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortOrder === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return result;
  }, [baseFiltered, search, enabledFilter, sortField, sortOrder]);

  const handleDelete = (id: string) => {
    if (confirm("確定要刪除此題目嗎？此操作無法復原。")) {
      deleteQuestion(id);
    }
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
    // 延遲滾動，確保表單已渲染
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleFormSave = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleNewQuestion = () => {
    setEditingId(null);
    setShowForm(true);
    // 延遲滾動，確保表單已渲染
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // 切換 Tab 時重置搜尋
  React.useEffect(() => {
    setSearch("");
  }, [activeTab]);

  const editingQuestion = editingId
    ? data.questions.find((q) => q.id === editingId)
    : undefined;

  // 根據 Tab 決定默認類別
  const getDefaultCategory = (): QuestionCategory => {
    if (activeTab === "person") return "人物問答";
    if (activeTab === "music") return "音樂問答";
    return "其他"; // 一般題目默認使用"其他"類別
  };

  return (
    <div className="min-h-screen text-zinc-900">
      <main className="mx-auto w-full max-w-7xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight">題庫管理</h1>
          <p className="mt-2 text-zinc-600">管理所有題目，新增、編輯、刪除</p>
        </div>

        {/* Tab 切換 */}
        <div className="mb-6 flex gap-2 border-b-2 border-zinc-200">
          <button
            onClick={() => setActiveTab("general")}
            className={cn(
              "px-6 py-3 font-semibold transition-colors",
              activeTab === "general"
                ? "border-b-2 border-violet-600 text-violet-600"
                : "text-zinc-500 hover:text-zinc-700"
            )}
          >
            一般題目
          </button>
          <button
            onClick={() => setActiveTab("person")}
            className={cn(
              "px-6 py-3 font-semibold transition-colors",
              activeTab === "person"
                ? "border-b-2 border-violet-600 text-violet-600"
                : "text-zinc-500 hover:text-zinc-700"
            )}
          >
            人物問答
          </button>
          <button
            onClick={() => setActiveTab("music")}
            className={cn(
              "px-6 py-3 font-semibold transition-colors",
              activeTab === "music"
                ? "border-b-2 border-violet-600 text-violet-600"
                : "text-zinc-500 hover:text-zinc-700"
            )}
          >
            音樂問答
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder="搜尋答案、解釋..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="primary" onClick={handleNewQuestion}>
                    + 新增題目
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Select
                  value={enabledFilter}
                  onChange={(e) => setEnabledFilter(e.target.value as "ALL" | "YES" | "NO")}
                >
                  <option value="ALL">全部</option>
                  <option value="YES">已啟用</option>
                  <option value="NO">已停用</option>
                </Select>

                <Select
                  value={`${sortField}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split("-") as [SortField, SortOrder];
                    setSortField(field);
                    setSortOrder(order);
                  }}
                >
                  <option value="updatedAt-desc">最近更新</option>
                  <option value="createdAt-desc">最近新增</option>
                </Select>
              </div>

              <p className="mt-3 text-sm text-zinc-500">
                顯示 {filtered.length} / {baseFiltered.length} 條
              </p>
            </div>

            {showForm ? (
              <div ref={formRef} className="mb-6 rounded-2xl border border-zinc-200 bg-white p-5">
                <h2 className="mb-4 text-xl font-bold">
                  {editingQuestion ? "編輯題目" : "新增題目"}
                </h2>
                <QuestionForm
                  question={editingQuestion}
                  defaultCategory={getDefaultCategory()}
                  onSave={handleFormSave}
                  onCancel={handleFormCancel}
                />
              </div>
            ) : null}

            <div className="space-y-3">
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-zinc-500">
                  沒有符合條件的題目
                </div>
              ) : (
                filtered.map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    onEdit={() => handleEdit(q.id)}
                    onDelete={() => handleDelete(q.id)}
                    onUse={() => router.push(`/dashboard?questionId=${q.id}`)}
                  />
                ))
              )}
            </div>
          </div>

          <div>
            <ImportExport />
          </div>
        </div>
      </main>
    </div>
  );
}

function QuestionCard({
  question,
  onEdit,
  onDelete,
  onUse,
}: {
  question: Question;
  onEdit: () => void;
  onDelete: () => void;
  onUse: () => void;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            {!question.enabled && (
              <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                已停用
              </span>
            )}
          </div>
          {question.question && (
            <h3 className="mb-1 text-lg font-bold whitespace-pre-wrap">{question.question}</h3>
          )}
          {question.category === "人物問答" && question.imageUrl && (
            <div className="mb-2">
              <img
                src={question.imageUrl}
                alt="人物圖片"
                className="max-h-32 w-auto rounded-lg object-contain"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = "none";
                  const container = img.parentElement;
                  if (container) {
                    const fallback = document.createElement("div");
                    fallback.className =
                      "mt-1 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 whitespace-pre-wrap";
                    fallback.textContent =
                      "圖片載入失敗：\n" +
                      (img.src || "（沒有 URL）") +
                      "\n\n請檢查 URL 是否正確、可公開存取，以及格式是否為瀏覽器支援的圖片格式（JPG / PNG / WebP 等）。";
                    container.appendChild(fallback);
                  }
                }}
              />
            </div>
          )}
          {question.category === "音樂問答" && question.audioUrl && (
            <div className="mb-2">
              <audio controls className="w-full rounded-lg">
                <source src={question.audioUrl} />
                您的瀏覽器不支援音訊播放。
              </audio>
            </div>
          )}
          <p className="text-sm text-zinc-600 whitespace-pre-wrap">
            <span className="font-medium">答案：</span>
            {question.answer}
          </p>
          {question.explanation && (
            <p className="mt-1 text-sm text-zinc-500 whitespace-pre-wrap">
              <span className="font-medium">解釋：</span>
              {question.explanation}
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        {question.enabled && question.category !== "人物問答" && question.category !== "音樂問答" && (
          <Button variant="primary" onClick={onUse} className="flex-1">
            使用此題目
          </Button>
        )}
        <Button variant="secondary" onClick={onEdit} className="flex-1">
          編輯
        </Button>
        <Button variant="secondary" onClick={onDelete} className="flex-1">
          刪除
        </Button>
      </div>
    </div>
  );
}
