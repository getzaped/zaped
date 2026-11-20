import { ORPCError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_EVENT_COPY, INTEGRATIONS_PATH } from "../constants";

const SHOWN_ERRORS = new Set([
  "CONFLICT",
  "FORBIDDEN",
  "NOT_FOUND",
  "TOO_MANY_REQUESTS",
  "PRECONDITION_FAILED",
]);

export function useCalendarEventActions() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const refetch = () => queryClient.invalidateQueries({ queryKey: orpc.calendar.key() });

  const toastError = (error: unknown, fallback: string) => {
    if (!(error instanceof ORPCError) || !SHOWN_ERRORS.has(error.code)) {
      toast.error(fallback);
      return;
    }
    if (error.code === "PRECONDITION_FAILED") {
      toast.error(error.message, {
        action: {
          label: CALENDAR_EVENT_COPY.OPEN_SETTINGS,
          onClick: () => navigate({ to: INTEGRATIONS_PATH }),
        },
      });
      return;
    }
    toast.error(error.message);
  };

  const create = useMutation(
    orpc.calendarEvent.create.mutationOptions({
      onSuccess: refetch,
      onError: (error) => toastError(error, CALENDAR_EVENT_COPY.CREATE_FAILED),
    }),
  );

  return { create: create.mutateAsync, toastError, refetch };
}
