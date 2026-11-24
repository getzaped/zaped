import {
  RiAlertFill,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiErrorWarningFill,
  RiInformationFill,
} from "@remixicon/react";
import { Spinner } from "@zaped/ui/components/spinner";
import { useTheme } from "next-themes";
import {
  Toaster as Sonner,
  toast as sonnerToast,
  type ExternalToast,
  type ToasterProps,
} from "sonner";

const toastClassNames = {
  toast:
    "flex w-full min-w-72 items-start gap-2 rounded-md bg-primary px-2.5 py-2 text-sm text-primary-foreground shadow-md",
  content: "flex min-w-0 flex-1 flex-col gap-0.5",
  title: "font-medium",
  description: "text-sm opacity-72",
  icon: "flex size-5 shrink-0 items-center justify-center [&>svg]:size-5",
  actionButton:
    "ml-auto h-5 shrink-0 cursor-pointer rounded bg-primary-foreground/12 px-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/20",
  cancelButton:
    "h-5 shrink-0 cursor-pointer rounded px-1.5 text-sm font-medium text-primary-foreground/72 transition-colors hover:bg-primary-foreground/12",
  closeButton:
    "order-last flex size-5 shrink-0 cursor-pointer items-center justify-center text-primary-foreground opacity-72 transition-opacity hover:opacity-100 [&>svg]:size-5",
};

const toastIcons = {
  success: <RiCheckboxCircleFill className="text-green-base" />,
  info: <RiInformationFill className="text-blue-base" />,
  warning: <RiAlertFill className="text-orange-base" />,
  error: <RiErrorWarningFill className="text-red-base" />,
  loading: <Spinner className="size-5" />,
  close: <RiCloseLine />,
};

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={toastIcons}
      expand
      gap={20}
      duration={5000}
      toastOptions={{ unstyled: true }}
      {...props}
    />
  );
};

type ToastMessage = Parameters<typeof sonnerToast>[0];

const styled = (data?: ExternalToast): ExternalToast => ({
  ...data,
  classNames: { ...toastClassNames, ...data?.classNames },
});

const variant =
  (show: typeof sonnerToast.success) => (message: ToastMessage, data?: ExternalToast) =>
    show(message, styled(data));

const toast = Object.assign(
  (message: ToastMessage, data?: ExternalToast) => sonnerToast(message, styled(data)),
  {
    success: variant(sonnerToast.success),
    error: variant(sonnerToast.error),
    info: variant(sonnerToast.info),
    warning: variant(sonnerToast.warning),
    loading: variant(sonnerToast.loading),
    message: variant(sonnerToast.message),
    custom: sonnerToast.custom,
    dismiss: sonnerToast.dismiss,
  },
);

export { Toaster, toast, toastClassNames, toastIcons };
