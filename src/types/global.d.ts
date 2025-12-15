declare global {
  interface GetBalanceReturnType {
    success: boolean;
    msg: string | number | undefined;
  }
  // enum TabType {
  //   REMOVE_BACKGROUND = "Remove Background",
  //   UPSCALE = "Upscale",
  // }

  // enum BtnType {
  //   REMOVE_BG_ACTIVE = "remove-bg-active",
  //   REMOVE_BG_DISABLED = "remove-bg-disabled",
  //   UPSCALE_ACTIVE = "upscale-active",
  //   UPSCALE_DISABLED = "upscale-disabled",
  //   CONTINUE = "continue",
  //   CHANGE_KEY = "change-key",
  //   BUY_MORE = "buy-more",
  //   NEW_KEY = "new-key",
  // }
}

declare module "*.png" {
  const value: string;
  export default value;
}

declare module "*.jpg" {
  const value: string;
  export default value;
}

declare module "*.jpeg" {
  const value: string;
  export default value;
}

declare module "*.svg" {
  const value: string;
  export default value;
}

declare module "*.gif" {
  const value: string;
  export default value;
}

declare module "*.webp" {
  const value: string;
  export default value;
}

export {};
