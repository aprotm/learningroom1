"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { LessonEditorToolbar } from "@/components/admin/LessonEditorToolbar";
import { LessonEditorPreview } from "@/components/admin/LessonEditorPreview";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface LessonEditorClientProps {
  lessonId: string;
  initialContent: string;
  initialLastModified: string;
}

export function LessonEditorClient({
  lessonId,
  initialContent,
  initialLastModified,
}: LessonEditorClientProps) {
  const [content, setContent] = useState(initialContent);
  const [previewContent, setPreviewContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [lastSaved, setLastSaved] = useState(initialLastModified);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced preview update
  useEffect(() => {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = setTimeout(() => {
      setPreviewContent(content);
    }, 400);

    return () => {
      if (previewTimerRef.current) {
        clearTimeout(previewTimerRef.current);
      }
    };
  }, [content]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(content !== initialContent);
  }, [content, initialContent]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  // Ctrl+S to save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const handleSave = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveStatus("idle");

    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const data = await res.json();
        setSaveStatus("saved");
        setLastSaved(data.lastModified);
        setHasUnsavedChanges(false);
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        setSaveStatus("error");
      }
    } catch {
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  }, [content, isSaving, lessonId]);

  const handleInsertTag = useCallback(
    (before: string, after: string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = content.slice(start, end);
      const newContent =
        content.slice(0, start) + before + (selectedText || "nội dung") + after + content.slice(end);

      setContent(newContent);

      // Place cursor inside the inserted tag
      requestAnimationFrame(() => {
        const cursorPos = start + before.length + (selectedText || "nội dung").length;
        textarea.focus();
        textarea.setSelectionRange(
          start + before.length,
          cursorPos
        );
      });
    },
    [content]
  );

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-3">
      {/* Toolbar */}
      <LessonEditorToolbar
        onInsertTag={handleInsertTag}
        onSave={handleSave}
        isSaving={isSaving}
        lessonId={lessonId}
      />

      {/* Status Bar */}
      <div className="flex items-center justify-between px-2 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">
            {lessonId}
          </span>
          {hasUnsavedChanges && (
            <span className="flex items-center gap-1 text-amber-600 font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              Có thay đổi chưa lưu
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="flex items-center gap-1 text-emerald-600 font-bold animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Đã lưu thành công!
            </span>
          )}
          {saveStatus === "error" && (
            <span className="flex items-center gap-1 text-red-600 font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              Lỗi khi lưu! Vui lòng thử lại.
            </span>
          )}
          {isSaving && (
            <span className="flex items-center gap-1 text-blue-600 font-bold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang lưu...
            </span>
          )}
        </div>
        <div className="text-slate-400">
          Lưu lần cuối: {new Date(lastSaved).toLocaleString("vi-VN")}
        </div>
      </div>

      {/* Split Pane: Editor + Preview */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        {/* Editor Pane */}
        <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden min-h-0">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">
              Soạn thảo Markdown (SPEC v1.1)
            </span>
            <span className="ml-auto text-xs text-slate-400 font-mono">
              {content.length.toLocaleString()} ký tự
            </span>
          </div>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            className="flex-1 w-full resize-none p-5 font-mono text-sm leading-relaxed text-slate-800 focus:outline-none bg-white placeholder:text-slate-300 min-h-0"
            placeholder="Nhập nội dung bài học ở đây..."
            spellCheck={false}
            style={{ tabSize: 2 }}
          />
        </div>

        {/* Preview Pane */}
        <div className="min-h-0 overflow-auto">
          <LessonEditorPreview content={previewContent} />
        </div>
      </div>
    </div>
  );
}
