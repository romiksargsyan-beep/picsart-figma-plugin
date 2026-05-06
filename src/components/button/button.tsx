import React from "react";
import "./styles.scss";
import {
  ADD_CREDITS_BTN_TEXT,
  BUY_MORE_BTN_TEXT,
  CHANGE_KEY_BTN_TEXT,
  CONTINUE_BTN_TEXT,
  GET_NEW_KEY_BTN_TEXT,
  REMOVE_BG_BTN_TEXT,
  REMOVE_BG_NO_CREDITS_BTN_TEXT,
  SUBMIT_KEY_BTN_TEXT,
  UPSCALE_BTN_TEXT,
  UPSCALE_NO_CREDITS_BTN_TEXT,
  GENERATE_IMAGE_BTN_TEXT,
  GENERATE_IMAGE_NO_CREDITS_BTN_TEXT,
  EDIT_IMAGE_BTN_TEXT,
  EDIT_IMAGE_NO_CREDITS_BTN_TEXT,
} from "@ui_constants/texts";

import { BtnType } from "./../../types/enums";
import { useBalance } from "../../context/BalanceContext";

interface Props {
  type: BtnType;
  cb?: (factor?: string) => void;
  tabIndex?: number;
  /** Shown after the label (e.g. credit cost on generate). */
  trailingContent?: React.ReactNode;
  /** Overrides default `aria-label` (label only) when extra context is needed. */
  ariaLabel?: string;
}

const btnTypes: Record<BtnType, string> = {
  [BtnType.REMOVE_BG_ACTIVE]: REMOVE_BG_BTN_TEXT,
  [BtnType.REMOVE_BG_DISABLED]: REMOVE_BG_BTN_TEXT,
  [BtnType.REMOVE_BG_NO_CREDITS]: REMOVE_BG_NO_CREDITS_BTN_TEXT,
  [BtnType.UPSCALE_ACTIVE]: UPSCALE_BTN_TEXT,
  [BtnType.UPSCALE_NO_CREDITS]: UPSCALE_NO_CREDITS_BTN_TEXT,
  [BtnType.UPSCALE_DISABLED]: UPSCALE_BTN_TEXT,
  [BtnType.GENERATE_IMAGE_ACTIVE]: GENERATE_IMAGE_BTN_TEXT,
  [BtnType.GENERATE_IMAGE_NO_CREDITS]: GENERATE_IMAGE_NO_CREDITS_BTN_TEXT,
  [BtnType.GENERATE_IMAGE_DISABLED]: GENERATE_IMAGE_BTN_TEXT,
  [BtnType.EDIT_IMAGE_ACTIVE]: EDIT_IMAGE_BTN_TEXT,
  [BtnType.EDIT_IMAGE_NO_CREDITS]: EDIT_IMAGE_NO_CREDITS_BTN_TEXT,
  [BtnType.EDIT_IMAGE_DISABLED]: EDIT_IMAGE_BTN_TEXT,
  [BtnType.CONTINUE]: CONTINUE_BTN_TEXT,
  [BtnType.BUY_MORE]: BUY_MORE_BTN_TEXT,
  [BtnType.CHANGE_KEY]: CHANGE_KEY_BTN_TEXT,
  [BtnType.NEW_KEY]: GET_NEW_KEY_BTN_TEXT,
  [BtnType.SUBMIT_ACTIVE]: SUBMIT_KEY_BTN_TEXT,
  [BtnType.SUBMIT_DISABLED]: SUBMIT_KEY_BTN_TEXT,
  [BtnType.ADD_CREDITS]: ADD_CREDITS_BTN_TEXT,
};

const button: React.FC<Props> = ({ type, cb, tabIndex, trailingContent, ariaLabel }) => {
  const { balance } = useBalance();
  const label = btnTypes[type];
  const isBuyCreditsType =
    type === BtnType.BUY_MORE ||
    type === BtnType.ADD_CREDITS ||
    type === BtnType.REMOVE_BG_NO_CREDITS ||
    type === BtnType.UPSCALE_NO_CREDITS ||
    type === BtnType.GENERATE_IMAGE_NO_CREDITS ||
    type === BtnType.EDIT_IMAGE_NO_CREDITS;
  const lowBalanceBuyClass = isBuyCreditsType && balance < 50 ? "buy-credits-low-balance" : "";
  return (
    <div
      onClick={() => (cb ? cb() : void 0)}
      className={`btn-container ${type} ${lowBalanceBuyClass}`}
      tabIndex={tabIndex}
      role="button"
      aria-label={ariaLabel ?? label}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (cb) cb();
        }
      }}
    >
      <span className="btn-inner">
        <span className="btn-text">{label}</span>
        {trailingContent}
      </span>
    </div>
  );
};

export default button;
