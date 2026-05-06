import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ASPECT_RATIO_OPTIONS } from "@constants/index";

type AspectRatioPickerProps = {
  value: string;
  onChange: (ratio: string) => void;
  overlayRootRef: React.RefObject<HTMLDivElement | null>;
};

const CheckIcon = () => (
  <svg className="aspect-ratio-picker__check-svg" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path
      d="M2 6l2.5 2.5L10 3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AspectRatioPicker: React.FC<AspectRatioPickerProps> = ({
  value,
  onChange,
  overlayRootRef,
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t)) return;
      if (dialogRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const root = overlayRootRef.current;
  const overlay =
    open && root ? (
      <div
        className="model-picker-overlay"
        role="presentation"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div
          ref={dialogRef}
          className="model-picker-overlay__dialog model-picker-overlay__dialog--aspect"
          role="dialog"
          aria-modal="true"
          aria-label="Select aspect ratio"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="model-picker__panel-title">Select aspect ratio</div>
          <ul
            className="aspect-ratio-picker__list"
            role="listbox"
            aria-label="Aspect ratios"
          >
            {ASPECT_RATIO_OPTIONS.map((option) => {
              const selected = option === value;
              return (
                <li key={option} className="aspect-ratio-picker__item-wrap" role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`aspect-ratio-picker__row${
                      selected ? " aspect-ratio-picker__row--selected" : ""
                    }`}
                    tabIndex={0}
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                  >
                    <span className="aspect-ratio-picker__check" aria-hidden>
                      {selected ? <CheckIcon /> : null}
                    </span>
                    <span className="aspect-ratio-picker__label">{option}</span>
                    <span className="aspect-ratio-picker__check-spacer" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="prompt-field-select prompt-field-select--ratio"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={12}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="prompt-field-select__value prompt-field-select__value--centered">
          {value}
        </span>
      </button>
      {overlay && root ? createPortal(overlay, root) : null}
    </>
  );
};

export default AspectRatioPicker;
