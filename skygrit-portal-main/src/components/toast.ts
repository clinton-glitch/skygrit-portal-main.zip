import { createContext, useContext } from "react";
export type Notify = (message: string, bad?: boolean) => void;
export const ToastContext = createContext<Notify>(() => {});
export const useToast = () => useContext(ToastContext);
