import { AssistantErrorKind } from "../constants";

type ChatModule = typeof import("./chat");

let loading: Promise<ChatModule> | null = null;

export function loadChat() {
  loading ??= import("./chat").catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

export const describeError = (error: unknown) =>
  loadChat().then(
    ({ errorKind }) => errorKind(error),
    () => (navigator.onLine ? AssistantErrorKind.FAILED : AssistantErrorKind.OFFLINE),
  );
