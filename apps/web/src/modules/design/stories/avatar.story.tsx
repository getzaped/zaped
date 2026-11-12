import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCompact,
  AvatarGroupCompactCount,
  AvatarGroupCount,
  AvatarImage,
} from "@zaped/ui/components/avatar";

import { defineStory, type Args } from "../lib/story";

type AvatarProps = Parameters<typeof Avatar>[0];
type BadgeProps = Parameters<typeof AvatarBadge>[0];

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

const sizes = ["xs", "sm", "default", "lg", "xl", "2xl", "3xl", "4xl", "5xl"] as const;

const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#97baff"/><stop offset="1" stop-color="#7d52f4"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/><circle cx="20" cy="16" r="7" fill="#fff" fill-opacity=".85"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="#fff" fill-opacity=".85"/></svg>',
  );

const people = [
  { initials: "AM", color: "sky" },
  { initials: "SL", color: "orange" },
  { initials: "JK", color: "green" },
] as const;

function Face({ a }: { a: Args }) {
  return (
    <Avatar size={a.size as AvatarProps["size"]} color={a.color as AvatarProps["color"]}>
      {a.content === "image" && <AvatarImage src={photo} alt="" />}
      {a.content === "initials" || a.content === "image" ? (
        <AvatarFallback>{a.initials}</AvatarFallback>
      ) : (
        <AvatarFallback placeholder={a.content === "company" ? "company" : "user"} />
      )}
      {a.status !== "none" && (
        <AvatarBadge
          status={a.status as BadgeProps["status"]}
          position={a.position as BadgeProps["position"]}
        />
      )}
    </Avatar>
  );
}

export const avatarStory = defineStory({
  id: "avatar",
  title: "Avatar",
  group: "Primitives",
  description:
    "Initials, a photo or an empty placeholder on a soft colour, with an optional status. Groups overlap with a count; the compact group sits in a pill.",
  args: {
    size: { control: "select", options: sizes, default: "default" },
    color: { control: "select", options: colors, default: "sky" },
    content: {
      control: "select",
      options: ["initials", "image", "user", "company"],
      default: "initials",
    },
    initials: { control: "text", default: "AM" },
    status: {
      control: "select",
      options: ["none", "online", "busy", "away", "offline"],
      default: "none",
    },
    position: { control: "select", options: ["bottom", "top"], default: "bottom" },
    layout: { control: "select", options: ["single", "group", "compact"], default: "single" },
    stroke: { control: "boolean", default: false },
  },
  render: (a) => {
    if (a.layout === "group")
      return (
        <AvatarGroup size={a.size as AvatarProps["size"]}>
          {people.map((p) => (
            <Avatar key={p.initials} color={p.color}>
              <AvatarFallback>{p.initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+2</AvatarGroupCount>
        </AvatarGroup>
      );
    if (a.layout === "compact")
      return (
        <AvatarGroupCompact
          size={(["sm", "default", "lg"].includes(String(a.size)) ? a.size : "default") as "sm"}
          variant={a.stroke ? "stroke" : "default"}
        >
          {people.map((p) => (
            <Avatar key={p.initials} color={p.color}>
              <AvatarFallback>{p.initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCompactCount>+9</AvatarGroupCompactCount>
        </AvatarGroupCompact>
      );
    return <Face a={a} />;
  },
  code: (a) => {
    const size = a.size !== "default" ? ` size="${a.size}"` : "";
    const faces = people.map(
      (p) =>
        `  <Avatar color="${p.color}">\n    <AvatarFallback>${p.initials}</AvatarFallback>\n  </Avatar>`,
    );
    if (a.layout === "group")
      return [
        `<AvatarGroup${size}>`,
        ...faces,
        "  <AvatarGroupCount>+2</AvatarGroupCount>",
        "</AvatarGroup>",
      ].join("\n");
    if (a.layout === "compact")
      return [
        `<AvatarGroupCompact${size}${a.stroke ? ' variant="stroke"' : ""}>`,
        ...faces,
        "  <AvatarGroupCompactCount>+9</AvatarGroupCompactCount>",
        "</AvatarGroupCompact>",
      ].join("\n");
    const badge = [
      a.status !== "online" && `status="${a.status}"`,
      a.position !== "bottom" && `position="${a.position}"`,
    ].filter(Boolean);
    const children = [
      a.content === "image" && '  <AvatarImage src="…" alt="" />',
      a.content === "initials" || a.content === "image"
        ? `  <AvatarFallback>${a.initials}</AvatarFallback>`
        : `  <AvatarFallback${a.content === "company" ? ' placeholder="company"' : ""} />`,
      a.status !== "none" && `  <AvatarBadge${badge.length ? " " + badge.join(" ") : ""} />`,
    ].filter(Boolean);
    return `<Avatar${size} color="${a.color}">\n${children.join("\n")}\n</Avatar>`;
  },
  matrix: { rows: "status", cols: "size" },
});
