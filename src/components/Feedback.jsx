"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CheckCircle, XCircle } from "lucide-react";

const FeedbackContext = createContext(null);

/** { toast(pesan, "sukses" | "gagal"), confirm({ title, text, action, danger }) } */
export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const [message, setMessage] = useState(null);
  const [question, setQuestion] = useState(null);
  const dialogRef = useRef(null);

  const toast = useCallback((text, type = "sukses") => {
    setMessage({ text, type });
  }, []);

  const confirm = useCallback(
    (options) => new Promise((resolve) => setQuestion({ ...options, resolve })),
    [],
  );

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (question) dialogRef.current?.showModal();
  }, [question]);

  const answer = (value) => {
    question?.resolve(value);
    setQuestion(null);
  };

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);
  const Icon = message?.type === "gagal" ? XCircle : CheckCircle;

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex justify-center"
      >
        {message && (
          <p
            className={`flex max-w-md items-start gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-lg ${
              message.type === "gagal" ? "bg-red-700" : "bg-teks"
            }`}
          >
            <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
            {message.text}
          </p>
        )}
      </div>

      {question && (
        <dialog
          ref={dialogRef}
          onCancel={() => answer(false)}
          aria-labelledby="judul-konfirmasi"
          className="w-[min(92vw,26rem)] rounded-2xl p-6 text-teks backdrop:bg-teks/60"
        >
          <h2 id="judul-konfirmasi" className="text-xl">
            {question.title}
          </h2>
          {question.text && <p className="mt-2 text-teks-soft">{question.text}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn btn-garis" onClick={() => answer(false)}>
              Batal
            </button>
            <button
              type="button"
              className={`btn ${question.danger ? "btn-bahaya" : "btn-utama"}`}
              onClick={() => answer(true)}
            >
              {question.action}
            </button>
          </div>
        </dialog>
      )}
    </FeedbackContext.Provider>
  );
}
