"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ButtonPrimary } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { FormatButton } from "@/components/FormatButton";
import { IconButton } from "@/components/IconButton";
import { LabelDot } from "@/components/LabelDot";
import type { MemoColor } from "@/components/MemoItem";
import type { Memo } from "@/data/memos";
import { blocksToDom, domToBlocks, previewOf } from "@/lib/editor";
import { clearDraft, createMemo, loadDraft, storeDraft, updateMemo } from "@/lib/memo-store";

const CATEGORIES = ["업무", "개인", "아이디어"];
const COLORS: MemoColor[] = ["blue", "green", "orange", "pink"];

type Format = { bold: boolean; block: string; list: boolean };
const NO_FORMAT: Format = { bold: false, block: "", list: false };

type MemoEditorProps = {
  /** 있으면 그 메모를 고치는 수정 모드, 없으면 새 메모 쓰기 */
  memo?: Memo;
};

export function MemoEditor({ memo }: MemoEditorProps) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(memo?.title ?? "");
  const [category, setCategory] = useState(memo?.category ?? "개인");
  const [color, setColor] = useState<MemoColor>(memo?.color ?? "blue");
  const [draftSaved, setDraftSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [format, setFormat] = useState<Format>(NO_FORMAT);
  const restored = useRef(false);
  const initialMemo = useRef(memo); // 화면이 열릴 때의 메모(저장소가 바뀌어도 쓰던 글을 덮지 않는다)

  // 수정이면 그 메모의 본문을, 새 글이면 쓰던 글(임시 저장)을 불러온다
  useEffect(() => {
    if (initialMemo.current) {
      if (editorRef.current) blocksToDom(initialMemo.current.body, editorRef.current);
      restored.current = true;
      return;
    }
    const draft = loadDraft();
    if (draft) {
      /* eslint-disable react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 붙은 뒤에만 읽을 수 있다 */
      setTitle(draft.title);
      setCategory(draft.category);
      setColor(draft.color);
      setDraftSaved(true);
      /* eslint-enable react-hooks/set-state-in-effect */
      if (editorRef.current) blocksToDom(draft.body, editorRef.current);
    }
    restored.current = true;
  }, []);

  // 글이 바뀌면 잠시 뒤 임시 저장한다
  const scheduleDraft = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stateRef = useRef({ title, category, color });
  useEffect(() => {
    stateRef.current = { title, category, color };
  });
  const writeDraft = () => {
    if (memo) return; // 수정 중에는 저장하기를 눌러야 반영된다
    clearTimeout(scheduleDraft.current);
    scheduleDraft.current = setTimeout(() => {
      if (!editorRef.current) return;
      storeDraft({ ...stateRef.current, body: domToBlocks(editorRef.current) });
      setDraftSaved(true);
    }, 400);
  };
  useEffect(() => {
    if (restored.current) writeDraft();
    // 제목·분류·색이 바뀔 때만 임시 저장한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, category, color]);
  useEffect(() => () => clearTimeout(scheduleDraft.current), []);

  // 커서가 있는 글자의 서식을 서식 막대에 보여 준다
  useEffect(() => {
    const update = () => {
      const sel = document.getSelection();
      const editor = editorRef.current;
      if (!editor || !sel?.anchorNode || !editor.contains(sel.anchorNode)) return;
      setFormat({
        bold: document.queryCommandState("bold"),
        block: document.queryCommandValue("formatBlock").toLowerCase(),
        list: document.queryCommandState("insertUnorderedList"),
      });
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  const run = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    writeDraft();
  };
  const toggleBlock = (tag: "h2" | "h3") =>
    run("formatBlock", format.block === tag ? "div" : tag);

  const onEditorInput = () => {
    const el = editorRef.current;
    // 다 지우면 안내 문구가 다시 보이도록 비운다
    if (el && !el.textContent && !el.querySelector("li,h2,h3")) el.replaceChildren();
    writeDraft();
  };

  const save = async () => {
    if (saving) return;
    const trimmed = title.trim();
    if (!trimmed) {
      titleRef.current?.focus();
      return;
    }
    const body = editorRef.current ? domToBlocks(editorRef.current) : [];
    const input = { title: trimmed, preview: previewOf(body), color, category, body };
    setSaving(true);
    setSaveError("");
    try {
      if (memo) {
        await updateMemo(memo.id, input);
        router.push(`/memo/${memo.id}`);
        return;
      }
      await createMemo(input);
      clearTimeout(scheduleDraft.current);
      clearDraft();
      router.push("/");
    } catch (e) {
      // 저장에 실패해도 쓰던 글은 그대로 둔다
      setSaveError(e instanceof Error ? e.message : "저장하지 못했어요.");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pb-space-34 pt-space-48">
      <nav className="flex items-center justify-between">
        <IconButton icon="chevron-left" label="뒤로가기" href={memo ? `/memo/${memo.id}` : "/"} />
        <p className="text-caption-sm text-text-muted" aria-live="polite">
          {!memo && draftSaved ? "자동 저장됨" : ""}
        </p>
      </nav>

      <main className="flex flex-1 flex-col gap-space-12">
        <label className="flex cursor-text flex-col gap-space-4 rounded-lg bg-surface-card px-space-20 py-space-16 -outline-offset-2 outline-primary focus-within:outline-2">
          <span className="text-caption-sm text-text-muted">제목</span>
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
            className="w-full bg-transparent text-title-md text-text-primary outline-none placeholder:text-text-muted"
          />
        </label>

        <div className="flex flex-col gap-space-12 px-space-8 py-space-4">
          <div className="flex items-center gap-space-8" role="group" aria-label="분류">
            <span className="text-caption-sm text-text-muted">분류</span>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={c} selected={c === category} onClick={() => setCategory(c)} />
            ))}
          </div>
          <div className="flex items-center gap-space-8" role="radiogroup" aria-label="색">
            <span className="text-caption-sm text-text-muted">색</span>
            {COLORS.map((c) => (
              <LabelDot key={c} color={c} selected={c === color} onClick={() => setColor(c)} />
            ))}
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-lg bg-surface-card -outline-offset-2 outline-primary focus-within:outline-2">
          <div className="flex h-13 items-center gap-space-4 px-space-12" role="toolbar" aria-label="서식">
            <FormatButton label="B" active={format.bold} onClick={() => run("bold")} />
            <FormatButton label="제목" active={format.block === "h2"} onClick={() => toggleBlock("h2")} />
            <FormatButton label="소제목" active={format.block === "h3"} onClick={() => toggleBlock("h3")} />
            <FormatButton label="목록" active={format.list} onClick={() => run("insertUnorderedList")} />
          </div>
          <hr className="h-px border-0 bg-border-default" />
          <div
            className="min-h-40 cursor-text px-space-20 py-space-16"
            onClick={() => editorRef.current?.focus()}
          >
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="내용"
              data-placeholder="내용을 입력하세요"
              onInput={onEditorInput}
              className="flex flex-col gap-space-8 text-body-md text-text-secondary outline-none empty:before:text-text-muted empty:before:content-[attr(data-placeholder)] [&_b]:text-label-md [&_b]:text-text-primary [&_h2]:text-title-lg [&_h2]:text-text-primary [&_h3]:text-title-md [&_h3]:text-text-primary [&_li]:pl-space-4 [&_ul]:list-disc [&_ul]:pl-space-20"
            />
          </div>
        </div>
      </main>

      <div className="sticky bottom-space-34 flex flex-col gap-space-8">
        {saveError && (
          <p role="alert" className="px-space-8 text-caption-sm text-text-secondary">
            저장하지 못했어요. {saveError}
          </p>
        )}
        <ButtonPrimary onClick={save}>{saving ? "저장하는 중…" : "저장하기"}</ButtonPrimary>
      </div>
    </div>
  );
}
