import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@zaped/ui/components/avatar";

import { defineStory, type Args } from "../lib/story";

type AvatarProps = Parameters<typeof Avatar>[0];

const colors = [
  "gray",
  "blue",
  "orange",
  "red",
  "green",
  "yellow",
  "purple",
  "sky",
  "pink",
  "teal",
] as const;

const statusClass = {
  online: "",
  busy: "bg-red-base",
  away: "bg-yellow-base",
  offline: "bg-gray-base",
} as const;

const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#97baff"/><stop offset="1" stop-color="#7d52f4"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/><circle cx="20" cy="16" r="7" fill="#fff" fill-opacity=".85"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="#fff" fill-opacity=".85"/></svg>',
  );

const people = [
  { initials: "PS", color: "sky" },
  { initials: "SL", color: "orange" },
  { initials: "JK", color: "green" },
] as const;

function Face({ a }: { a: Args }) {
  const status = String(a.status) as keyof typeof statusClass | "none";
  return (
    <Avatar size={a.size as AvatarProps["size"]} color={a.color as AvatarProps["color"]}>
      {a.image && <AvatarImage src={photo} alt="" />}
      <AvatarFallback>{a.initials}</AvatarFallback>
      {status !== "none" && <AvatarBadge className={statusClass[status]} />}
    </Avatar>
  );
}

export const avatarStory = defineStory({
  id: "avatar",
  title: "Avatar",
  group: "Primitives",
  description:
    "shadcn's Avatar with AlignUI's faces: initials on a soft colour, a status dot, and overlapping groups with a count.",
  args: {
    size: { control: "select", options: ["xs", "sm", "default", "lg"], default: "default" },
    color: { control: "select", options: colors, default: "sky" },
    initials: { control: "text", default: "PS" },
    image: { control: "boolean", default: false },
    status: {
      control: "select",
      options: ["none", "online", "busy", "away", "offline"],
      default: "none",
    },
    group: { control: "boolean", default: false },
  },
  render: (a) =>
    a.group ? (
      <AvatarGroup>
        {people.map((p) => (
          <Avatar key={p.initials} size={a.size as AvatarProps["size"]} color={p.color}>
            <AvatarFallback>{p.initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount>+2</AvatarGroupCount>
      </AvatarGroup>
    ) : (
      <Face a={a} />
    ),
  code: (a) => {
    if (a.group)
      return [
        "<AvatarGroup>",
        ...people.map(
          (p) =>
            `  <Avatar${a.size !== "default" ? ` size="${a.size}"` : ""} color="${p.color}">\n    <AvatarFallback>${p.initials}</AvatarFallback>\n  </Avatar>`,
        ),
        "  <AvatarGroupCount>+2</AvatarGroupCount>",
        "</AvatarGroup>",
      ].join("\n");
    const attrs = [a.size !== "default" && `size="${a.size}"`, `color="${a.color}"`]
      .filter(Boolean)
      .join(" ");
    const children = [
      a.image && '  <AvatarImage src="…" alt="" />',
      `  <AvatarFallback>${a.initials}</AvatarFallback>`,
      a.status !== "none" &&
        `  <AvatarBadge${statusClass[a.status as keyof typeof statusClass] ? ` className="${statusClass[a.status as keyof typeof statusClass]}"` : ""} />`,
    ].filter(Boolean);
    return `<Avatar ${attrs}>\n${children.join("\n")}\n</Avatar>`;
  },
  matrix: { rows: "color", cols: "size" },
});
