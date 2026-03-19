import { useState, useEffect } from "react";

type ToastProps = {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
};

let count = 0;
const generateId = () => {
  count = (count + 1) % Number.MAX_VALUE;
  return count.toString();
};

type ToastActionElement = React.ReactElement;

export const toastState = {
  toasts: [] as ToastProps[],
  listeners: [] as ((toasts: ToastProps[]) => void)[],
  
  add(toast: Omit<ToastProps, "id">) {
    const id = generateId();
    const newToast = { ...toast, id };
    this.toasts = [...this.toasts, newToast];
    this.notify();
    
    setTimeout(() => {
      this.dismiss(id);
    }, 5000);
    
    return id;
  },
  
  dismiss(id: string) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.notify();
  },
  
  notify() {
    this.listeners.forEach((listener) => listener(this.toasts));
  }
};

export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>(toastState.toasts);

  useEffect(() => {
    const listener = (newToasts: ToastProps[]) => setToasts(newToasts);
    toastState.listeners.push(listener);
    return () => {
      toastState.listeners = toastState.listeners.filter((l) => l !== listener);
    };
  }, []);

  return {
    toasts,
    toast: (props: Omit<ToastProps, "id">) => toastState.add(props),
    dismiss: (id: string) => toastState.dismiss(id),
  };
}
