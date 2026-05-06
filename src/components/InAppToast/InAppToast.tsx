import React, { useEffect, useCallback } from "react";
import type { AppApiError } from "@utils/appApiError";
import "./InAppToast.scss";

const AUTO_DISMISS_MS = 4500;

export type InAppToastState = {
  id: number;
  variant: "success" | "error";
  message: string;
  error?: AppApiError;
} | null;

type Props = {
  toast: InAppToastState;
  onDismiss: () => void;
};

const IconCheck: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
    <path
      fill="currentColor"
      d="M6.75 13.5 2.25 9l1.275-1.275L6.75 10.95l7.725-7.725L15.75 4.5z"
    />
  </svg>
);

const IconAlert: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
    <path
      fill="currentColor"
      d="M9 1.5 1.5 15h15L9 1.5zm0 10.125a.844.844 0 1 1 0-1.688.844.844 0 0 1 0 1.688zM8.156 7.313V9h1.688V7.313H8.156z"
    />
  </svg>
);

const IconClose: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
    <path
      fill="currentColor"
      d="M3.5 3.5 7 7l3.5-3.5 1 1L8 8l3.5 3.5-1 1L7 9l-3.5 3.5-1-1L6 8 2.5 4.5z"
    />
  </svg>
);

const InAppToast: React.FC<Props> = ({ toast, onDismiss }) => {
  const dismiss = useCallback(() => {
    onDismiss();
  }, [onDismiss]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(t);
  }, [toast, dismiss]);

  if (!toast) return null;

  const isError = toast.variant === "error";
  const label = toast.error?.message ?? toast.message;

  return (
    <div
      className={`in-app-toast in-app-toast--${toast.variant}`}
      role={isError ? "alert" : "status"}
    >
      <span className="in-app-toast__icon" aria-hidden>
        {isError ? <IconAlert /> : <IconCheck />}
      </span>
      <span className="in-app-toast__text">{label}</span>
      <button
        type="button"
        className="in-app-toast__close"
        onClick={dismiss}
        aria-label="Dismiss notification"
      >
        <IconClose />
      </button>
    </div>
  );
};

export default InAppToast;
