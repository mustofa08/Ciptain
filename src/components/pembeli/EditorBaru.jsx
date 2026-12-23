"use client";
import { useCallback, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Loading } from "@/components/ui";
import { isDesign } from "@/lib/desain";
import { cleanContent, emptyContent } from "@/lib/undangan";
import Editor from "./Editor";

const noop = () => () => {};

function readDraft(key) {
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    if (!draft || !isDesign(draft.design, draft.palette)) return null;
    return { ...draft, content: cleanContent(draft.content) };
  } catch {
    return null;
  }
}

/** Undangan baru. Isiannya disimpan di perangkat sampai pembeli masuk dan menyimpan. */
export default function EditorBaru({ template, signedIn, autoSave }) {
  const router = useRouter();
  // Draf hanya ada di browser, jadi formulir baru ditampilkan setelah halaman aktif.
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const key = `ciptain-draf-${template.id}`;

  const onDraft = useCallback(
    (form) => {
      try {
        localStorage.setItem(key, JSON.stringify(form));
      } catch {
        // Mode privat bisa menolak penyimpanan. Formulir tetap bisa dipakai.
      }
    },
    [key],
  );
  const onSaved = useCallback(
    (id) => {
      localStorage.removeItem(key);
      router.push(`/user/undangan/${id}?baru=1`);
    },
    [key, router],
  );

  if (!ready) return <Loading text="Menyiapkan formulir..." />;
  const draft = readDraft(key);
  return (
    <Editor
      template={template}
      initial={
        draft ?? { design: template.design, palette: template.palette, content: emptyContent() }
      }
      signedIn={signedIn}
      autoSave={autoSave && !!draft}
      onDraft={onDraft}
      onSaved={onSaved}
    />
  );
}
