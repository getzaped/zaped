export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export const LIST_NAME_MAX_LENGTH = 40;

export const INBOX_LIST = {
  NAME: "Inbox",
  COLOR: "#7b7b7b",
} as const;

export const LIST_ERRORS = {
  NOT_FOUND: "List not found",
  INBOX_DELETE: "The inbox can't be deleted",
  INBOX_RENAME: "The inbox can't be renamed",
} as const;
