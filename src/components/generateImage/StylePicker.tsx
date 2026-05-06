import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { STYLE_OPTIONS } from "@constants/index";

type StylePickerProps = {
  value: string;
  onChange: (style: string) => void;
  overlayRootRef: React.RefObject<HTMLDivElement | null>;
};

const CheckIcon = () => (
  <svg className="style-picker__check-svg" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path
      d="M2 6l2.5 2.5L10 3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const StylePicker: React.FC<StylePickerProps> = ({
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
          className="model-picker-overlay__dialog model-picker-overlay__dialog--style"
          role="dialog"
          aria-modal="true"
          aria-label="Select style"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="model-picker__panel-title">Select style</div>
          <ul className="style-picker__list" role="listbox" aria-label="Styles">
            {STYLE_OPTIONS.map((option) => {
              const selected = option === value;
              return (
                <li key={option} className="style-picker__item-wrap" role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`style-picker__row${
                      selected ? " style-picker__row--selected" : ""
                    }`}
                    tabIndex={0}
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                  >
                    <span className="style-picker__check" aria-hidden>
                      {selected ? <CheckIcon /> : null}
                    </span>
                    <span className="style-picker__label">{option}</span>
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
        className="option-select style-picker__trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={18}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="style-picker__trigger-value">{value}</span>
      </button>
      {overlay && root ? createPortal(overlay, root) : null}
    </>
  );
};

export default StylePicker;
