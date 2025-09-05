import React, { createContext, useCallback, useContext, useState, ReactNode, FC, useEffect } from "react";

// ===== Typings =====
type ToastType = "success" | "error";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

interface ToastProviderProps {
  children: ReactNode;
}

interface ToastItemProps {
  toast: Toast;
  onClose: () => void;
}

// ===== Context =====
const ToastContext = createContext<ToastContextType | undefined>(undefined);
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};

// ===== Provider =====
export const ToastProvider: FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "success", duration: number = 2000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);
  }, []);

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Container */}
      <div
        style={{
          position: "fixed",
          top: 70,
          right: 15,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          zIndex: 9999,
        }}
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// ===== Toast Item =====
const ToastItem: FC<ToastItemProps> = ({ toast, onClose }) => {
  const { message, type, duration } = toast;
  const [progress, setProgress] = useState<number>(100);

  useEffect(() => {
    const step = 100 / (duration / 100);
    const interval = setInterval(() => {
      setProgress((p) => Math.max(p - step, 0));
    }, 100);
    return () => clearInterval(interval);
  }, [duration]);

  return (
    <div
      style={{
        backgroundColor: type === "success" ? "#4CAF50" : "#f44336",
        color: "white",
        padding: "12px 20px",
        borderRadius: 8,
        minWidth: 250,
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
      }}
      onClick={onClose}
    >
      {message}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 4,
          width: `${progress}%`,
          backgroundColor: "rgba(255,255,255,0.7)",
          transition: "width 0.1s linear",
        }}
      />
    </div>
  );
};
