import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  GENERATE_IMAGE_MODEL_OPTIONS,
  getGenerateImageModelMeta,
  getModelListTitle,
} from "@constants/index";
import { IconCoins } from "@picsart/design-system/foundation/icons/IconCoins";

type ModelPickerProps = {
  value: string;
  onChange: (urn: string) => void;
  overlayRootRef: React.RefObject<HTMLDivElement | null>;
};

const ModelKindIcon = ({ urn }: { urn: string }) => {
  const isFlux = urn.includes("fluxai") || urn.includes("flux_");
  const isGoogle = urn.includes("google:");
  return (
    <span className="model-picker__icon-wrap" aria-hidden>
      {isFlux ? (
        <svg className="model-picker__icon-svg" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 2L10.5 6.5L15 8L10.5 9.5L8 14L5.5 9.5L1 8L5.5 6.5L8 2Z"
            fill="#9E9E9E"
          />
        </svg>
      ) : isGoogle ? (
        <svg className="model-picker__icon-svg" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 1.5l1.2 3.1 3.3.3-2.5 2.2.8 3.2L8 9.2 4.2 10.3l.8-3.2-2.5-2.2 3.3-.3L8 1.5z"
            fill="#9E9E9E"
          />
        </svg>
      ) : (
        <svg className="model-picker__icon-svg" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="4" fill="#9E9E9E" />
        </svg>
      )}
    </span>
  );
};

const CheckIcon = () => (
  <svg className="model-picker__check-svg" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path
      d="M2 6l2.5 2.5L10 3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ModelPicker: React.FC<ModelPickerProps> = ({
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
          className="model-picker-overlay__dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Select model"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="model-picker__panel-title">Select model</div>
          <ul className="model-picker__list" role="listbox" aria-label="Models">
            {GENERATE_IMAGE_MODEL_OPTIONS.map((urn) => {
              const selected = urn === value;
              const meta = getGenerateImageModelMeta(urn);
              return (
                <li key={urn} className="model-picker__item-wrap" role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`model-picker__item${
                      selected ? " model-picker__item--selected" : ""
                    }`}
                    tabIndex={0}
                    onClick={() => {
                      onChange(urn);
                      setOpen(false);
                    }}
                  >
                    <span className="model-picker__check" aria-hidden>
                      {selected ? <CheckIcon /> : null}
                    </span>
                    <ModelKindIcon urn={urn} />
                    <div className="model-picker__text">
                      <div className="model-picker__row-title">
                        <span className="model-picker__name">
                          {getModelListTitle(urn)}
                        </span>
                        {meta.newBadge ? (
                          <span className="model-picker__badge">NEW</span>
                        ) : null}
                      </div>
                      {meta.description ? (
                        <div className="model-picker__desc">{meta.description}</div>
                      ) : null}
                    </div>
                    <span className="model-picker__credits">
                      <IconCoins fill="currentColor" width={12} height={12} />
                      <span>{meta.credits}</span>
                    </span>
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
        className="prompt-field-select prompt-field-select--model"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={11}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="prompt-field-select__value">
          {getModelListTitle(value)}
        </span>
      </button>
      {overlay && root ? createPortal(overlay, root) : null}
    </>
  );
};

export default ModelPicker;
