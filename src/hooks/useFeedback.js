import { createContext, useContext } from "react";

export const FeedbackContext = createContext(null);

/** { toast(pesan, "sukses" | "gagal"), confirm({ title, text, action, danger }) } */
export const useFeedback = () => useContext(FeedbackContext);
