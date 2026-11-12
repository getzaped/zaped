import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiErrorWarningFill,
  RiInformationFill,
} from "@remixicon/react";
import { Spinner } from "@zaped/ui/components/spinner";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const toastClassNames = {
  toast:
    "flex w-full min-w-72 items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground shadow-md",
  content: "flex min-w-0 flex-1 flex-col gap-0.5",
  title: "font-medium",
  description: "text-xs opacity-72",
  icon: "flex size-5 shrink-0 items-center justify-center [&>svg]:size-5",
  actionButton:
    "ml-auto h-7 shrink-0 cursor-pointer rounded-md bg-primary-foreground/12 px-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/20",
  cancelButton:
    "h-7 shrink-0 cursor-pointer rounded-md px-2.5 text-sm font-medium text-primary-foreground/72 transition-colors hover:bg-primary-foreground/12",
  closeButton: "text-primary-foreground/72",
};

const toastIcons = {
  success: <RiCheckboxCircleFill className="text-green-base" />,
  info: <RiInformationFill className="text-blue-base" />,
  warning: <RiErrorWarningFill className="text-orange-base" />,
  error: <RiCloseCircleFill className="text-red-base" />,
  loading: <Spinner className="size-5" />,
};

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={toastIcons}
      toastOptions={{ unstyled: true, classNames: toastClassNames }}
      {...props}
    />
  );
};

export { Toaster, toastClassNames, toastIcons };
