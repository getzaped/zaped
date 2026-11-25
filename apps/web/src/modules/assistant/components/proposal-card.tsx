import { RiCheckLine, RiCloseLine } from "@remixicon/react";
import {
  AiCard,
  AiCardActions,
  AiCardHeader,
  AiCardMeta,
  AiCardTitle,
} from "@zaped/ui/components/ai-card";
import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import { MessageAiMark } from "@zaped/ui/components/message";
import { PlanDiff, PlanDiffRow } from "@zaped/ui/components/plan-diff";
import { Spinner } from "@zaped/ui/components/spinner";
import { cn } from "@zaped/ui/lib/utils";

import { CHANGE_COPY, PROPOSAL_COPY, ProposalStatus } from "../constants";
import type { Proposal, ProposalRow, RowResult } from "../types";

export type ProposalActions = {
  toggleRow: (proposalId: string, rowId: string) => void;
  apply: (proposalId: string) => void;
  undo: (proposalId: string) => void;
  dismiss: (proposalId: string) => void;
};

const BUSY = new Set([ProposalStatus.APPLYING, ProposalStatus.UNDOING]);

function statusLabel(proposal: Proposal) {
  switch (proposal.status) {
    case ProposalStatus.APPLIED:
      return PROPOSAL_COPY.APPLIED;
    case ProposalStatus.PARTLY_APPLIED:
      return PROPOSAL_COPY.PARTLY_APPLIED;
    case ProposalStatus.UNDONE:
      return proposal.undoFailed ? PROPOSAL_COPY.UNDO_FAILED : PROPOSAL_COPY.UNDONE;
    case ProposalStatus.DISMISSED:
      return PROPOSAL_COPY.DISMISSED;
    default:
      return null;
  }
}

function Row({
  row,
  result,
  pending,
  selected,
  onToggle,
}: {
  row: ProposalRow;
  result: RowResult | undefined;
  pending: boolean;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <PlanDiffRow
      kind={row.kind}
      className={cn("items-start", !pending && !selected && "opacity-50")}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-medium">{row.label}</span>
        <span className="text-xs text-muted-foreground">{row.detail}</span>
        {row.clash && (
          <span className="text-xs text-orange-base">
            {CHANGE_COPY.CLASHES_WITH} {row.clash}
          </span>
        )}
        {pending && !row.undoable && (
          <span className="text-xs text-red-base">{CHANGE_COPY.NO_UNDO}</span>
        )}
        {result && !result.ok && <span className="text-xs text-red-base">{result.error}</span>}
      </div>
      {pending ? (
        <Checkbox checked={selected} onCheckedChange={onToggle} aria-label={row.label} />
      ) : result ? (
        result.ok ? (
          <RiCheckLine className="size-4 shrink-0 text-green-base" />
        ) : (
          <RiCloseLine className="size-4 shrink-0 text-red-base" />
        )
      ) : null}
    </PlanDiffRow>
  );
}

export function ProposalCard({
  proposal,
  actions,
}: {
  proposal: Proposal;
  actions: ProposalActions;
}) {
  const pending = proposal.status === ProposalStatus.PENDING;
  const busy = BUSY.has(proposal.status);
  const count = proposal.selected.length;
  const label = statusLabel(proposal);

  return (
    <AiCard
      className={cn("w-full p-3", proposal.status === ProposalStatus.DISMISSED && "opacity-60")}
    >
      <AiCardHeader>
        <MessageAiMark />
        <AiCardTitle>{proposal.summary}</AiCardTitle>
        {label && <AiCardMeta>{label}</AiCardMeta>}
      </AiCardHeader>
      <PlanDiff className="mt-3">
        {proposal.rows.map((row) => (
          <Row
            key={row.id}
            row={row}
            result={proposal.results[row.id]}
            pending={pending}
            selected={proposal.selected.includes(row.id)}
            onToggle={() => actions.toggleRow(proposal.id, row.id)}
          />
        ))}
      </PlanDiff>
      {(pending || busy || proposal.undo.length > 0) && (
        <AiCardActions className="mt-3 justify-end">
          {pending && (
            <>
              <Button variant="secondary" size="xs" onClick={() => actions.dismiss(proposal.id)}>
                {PROPOSAL_COPY.DISMISS}
              </Button>
              <Button size="xs" disabled={!count} onClick={() => actions.apply(proposal.id)}>
                {PROPOSAL_COPY.APPLY(count)}
              </Button>
            </>
          )}
          {busy && (
            <Button size="xs" disabled>
              <Spinner />
            </Button>
          )}
          {!pending && !busy && proposal.undo.length > 0 && (
            <Button variant="secondary" size="xs" onClick={() => actions.undo(proposal.id)}>
              {PROPOSAL_COPY.UNDO}
            </Button>
          )}
        </AiCardActions>
      )}
    </AiCard>
  );
}
