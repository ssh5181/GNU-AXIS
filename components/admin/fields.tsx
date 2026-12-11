"use client";

import type { ReactNode } from "react";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function Section({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold">{title}</h2>
      {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Label({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {hint && <span className="ml-1 text-xs text-slate-400">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function TextField(p: {
  label: string;
  value: string | null;
  onChange: (v: string) => void;
  hint?: string;
  wide?: boolean;
  required?: boolean;
  placeholder?: string;
  /** 입력 아래 노란 경고 (저장은 막지 않음) */
  warning?: string | null;
}) {
  const empty = p.required && !p.value;
  return (
    <Label label={p.required ? `${p.label} *` : p.label} hint={p.hint} wide={p.wide}>
      <input
        className={`${input} ${empty ? "border-red-300 bg-red-50" : ""}`}
        value={p.value ?? ""}
        placeholder={p.placeholder}
        onChange={(e) => p.onChange(e.target.value)}
      />
      {p.warning && <span className="mt-1 block text-xs font-normal text-amber-700">⚠ {p.warning}</span>}
    </Label>
  );
}

export function TextArea(p: { label: string; value: string | null; onChange: (v: string) => void; hint?: string; rows?: number }) {
  return (
    <Label label={p.label} hint={p.hint} wide>
      <textarea className={input} rows={p.rows ?? 3} value={p.value ?? ""} onChange={(e) => p.onChange(e.target.value)} />
    </Label>
  );
}

export function NumberField(p: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  hint?: string;
  nullable?: boolean;
}) {
  return (
    <Label label={p.label} hint={p.hint ?? (p.nullable ? "비우면 미기재(null)" : undefined)}>
      <input
        type="number"
        step="any"
        className={input}
        value={p.value ?? ""}
        onChange={(e) => {
          const v = e.target.value;
          p.onChange(v === "" ? (p.nullable ? null : 0) : Number(v));
        }}
      />
    </Label>
  );
}

export function SelectField<T extends string>(p: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Label label={p.label}>
      <select className={input} value={p.value} onChange={(e) => p.onChange(e.target.value as T)}>
        {p.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Label>
  );
}

/** 문자열 배열: 한 줄에 하나씩 */
export function ListField(p: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string; rows?: number }) {
  return (
    <Label label={p.label} hint={p.hint ?? "한 줄에 하나씩"} wide>
      <textarea
        className={input}
        rows={p.rows ?? Math.min(8, Math.max(2, p.value.length + 1))}
        value={p.value.join("\n")}
        onChange={(e) => p.onChange(e.target.value.split("\n"))}
      />
    </Label>
  );
}

export function CheckGroup<T extends string>(p: { label: string; value: T[]; options: readonly T[]; onChange: (v: T[]) => void }) {
  return (
    <Label label={`${p.label} *`} hint="복수 선택, 선택 순서가 주유형 순서" wide>
      <div className="flex flex-wrap gap-2">
        {p.options.map((o) => {
          const idx = p.value.indexOf(o);
          const on = idx >= 0;
          return (
            <button
              type="button"
              key={o}
              onClick={() => p.onChange(on ? p.value.filter((v) => v !== o) : [...p.value, o])}
              className={`rounded-full border px-3 py-1 text-sm ${
                on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {on && <span className="mr-1 text-xs opacity-80">{idx + 1}</span>}
              {o}
            </button>
          );
        })}
      </div>
    </Label>
  );
}

/** 객체 배열 편집용 표 */
export function RowsTable<R extends Record<string, string | number>>(p: {
  label: string;
  rows: R[];
  columns: { key: keyof R & string; label: string; type?: "number"; width?: string }[];
  empty: R;
  onChange: (rows: R[]) => void;
  footer?: ReactNode;
}) {
  const set = (i: number, k: keyof R, v: string) =>
    p.onChange(
      p.rows.map((r, j) => (j === i ? { ...r, [k]: typeof p.empty[k] === "number" ? (v === "" ? 0 : Number(v)) : v } : r)),
    );
  return (
    <div className="sm:col-span-2">
      <span className="text-xs font-semibold text-slate-600">{p.label}</span>
      <div className="mt-1 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              {p.columns.map((c) => (
                <th key={c.key} className="px-2 py-1.5 font-medium" style={{ width: c.width }}>
                  {c.label}
                </th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {p.rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                {p.columns.map((c) => (
                  <td key={c.key} className="px-1 py-1">
                    <input
                      type={c.type === "number" ? "number" : "text"}
                      step="any"
                      className="w-full rounded border border-transparent px-2 py-1 outline-none hover:border-slate-200 focus:border-blue-400"
                      value={String(r[c.key] ?? "")}
                      onChange={(e) => set(i, c.key, e.target.value)}
                    />
                  </td>
                ))}
                <td className="px-1 text-center">
                  <button
                    type="button"
                    onClick={() => p.onChange(p.rows.filter((_, j) => j !== i))}
                    className="text-slate-400 hover:text-red-600"
                    aria-label="행 삭제"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => p.onChange([...p.rows, { ...p.empty }])}
          className="text-xs font-semibold text-blue-700 hover:underline"
        >
          + 행 추가
        </button>
        {p.footer}
      </div>
    </div>
  );
}
