"use client";

import { useState, useRef, useEffect } from "react";

type Todo = {
  id: number;
  text: string;
  done: boolean;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      { id: Date.now(), text: trimmed, done: false },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const activeCount = todos.filter((t) => !t.done).length;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      {/* Header */}
      <div className="w-full max-w-lg mb-10">
        <h1 className="text-4xl font-bold tracking-tight text-stone-800">
          やること
        </h1>
        <p className="mt-1 text-sm text-stone-400">
          {activeCount > 0 ? `残り ${activeCount} 件` : "すべて完了しました"}
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-300 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent transition"
          />
          <button
            onClick={addTodo}
            className="px-5 py-3 rounded-xl bg-stone-800 text-white text-sm font-medium shadow-sm hover:bg-stone-700 active:scale-95 transition-all"
          >
            追加
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="w-full max-w-lg mb-4 flex gap-1 bg-stone-100 p-1 rounded-xl">
        {(
          [
            { key: "all", label: "すべて" },
            { key: "active", label: "未完了" },
            { key: "done", label: "完了済み" },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
              filter === key
                ? "bg-white text-stone-800 shadow-sm"
                : "text-stone-400 hover:text-stone-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Todo list */}
      <div className="w-full max-w-lg flex flex-col gap-2">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-stone-300 text-sm select-none">
            {filter === "done"
              ? "完了したタスクはありません"
              : filter === "active"
              ? "未完了のタスクはありません"
              : "タスクを追加してみましょう"}
          </div>
        )}

        {filtered.map((todo) => (
          <div
            key={todo.id}
            className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white border transition-all shadow-sm ${
              todo.done
                ? "border-stone-100 opacity-60"
                : "border-stone-200 hover:border-stone-300 hover:shadow-md"
            }`}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggleTodo(todo.id)}
              aria-label={todo.done ? "未完了に戻す" : "完了にする"}
              className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                todo.done
                  ? "bg-stone-800 border-stone-800"
                  : "border-stone-300 hover:border-stone-500"
              }`}
            >
              {todo.done && (
                <svg
                  className="w-2.5 h-2.5 text-white"
                  viewBox="0 0 10 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 4L3.5 6.5L9 1"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            {/* Text */}
            <span
              className={`flex-1 text-sm leading-relaxed ${
                todo.done
                  ? "line-through text-stone-400"
                  : "text-stone-700"
              }`}
            >
              {todo.text}
            </span>

            {/* Delete button */}
            <button
              onClick={() => deleteTodo(todo.id)}
              aria-label="削除"
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-stone-300 hover:text-red-400 hover:bg-red-50 transition-all"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 4L12 12M12 4L4 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Footer: clear completed */}
      {todos.some((t) => t.done) && (
        <div className="w-full max-w-lg mt-6 flex justify-end">
          <button
            onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
            className="text-xs text-stone-400 hover:text-red-400 transition-colors"
          >
            完了済みをすべて削除
          </button>
        </div>
      )}
    </main>
  );
}
