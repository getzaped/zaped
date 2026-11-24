import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    theme: {
      radius: ["10", "float", "float-inset-4", "float-inset-8", "float-inset-12"],
      text: ["2xs"],
    },
  },
});
