import { RiCheckboxCircleFill, RiErrorWarningLine } from "@remixicon/react";
import { Bubble, BubbleContent } from "@zaped/ui/components/bubble";
import { Button } from "@zaped/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@zaped/ui/components/empty";
import { Marker, MarkerContent, MarkerIcon } from "@zaped/ui/components/marker";
import {
  Message,
  MessageAiMark,
  MessageAvatar,
  MessageContent,
} from "@zaped/ui/components/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@zaped/ui/components/message-scroller";
import { Spinner } from "@zaped/ui/components/spinner";
import type { ReactNode } from "react";

import { ASSISTANT_COPY, ChatRole, STARTER_PROMPTS, TOOL_STEP_LABELS } from "../constants";
import type { ChatMessage, Proposal } from "../types";
import { ProposalCard, type ProposalActions } from "./proposal-card";

function Reply({ children }: { children: ReactNode }) {
  return (
    <Message>
      <MessageAvatar>
        <MessageAiMark />
      </MessageAvatar>
      <MessageContent>{children}</MessageContent>
    </Message>
  );
}

function Steps({ message }: { message: ChatMessage }) {
  if (!message.steps.length) return null;
  return (
    <div className="flex flex-col gap-1.5">
      {message.steps.map((step) => (
        <Marker key={step} className="text-muted-foreground">
          <MarkerIcon>
            <RiCheckboxCircleFill className="text-green-base" />
          </MarkerIcon>
          <MarkerContent>{TOOL_STEP_LABELS[step]}</MarkerContent>
        </Marker>
      ))}
    </div>
  );
}

function Cards({
  message,
  proposals,
  actions,
}: {
  message: ChatMessage;
  proposals: Record<string, Proposal>;
  actions: ProposalActions;
}) {
  return message.proposalIds.map((id) => {
    const proposal = proposals[id];
    return proposal ? <ProposalCard key={id} proposal={proposal} actions={actions} /> : null;
  });
}

function Entry({
  message,
  proposals,
  actions,
}: {
  message: ChatMessage;
  proposals: Record<string, Proposal>;
  actions: ProposalActions;
}) {
  if (message.role === ChatRole.USER) {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble align="end">
            <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }
  if (message.role === ChatRole.ERROR) {
    return (
      <Reply>
        <Marker className="text-red-base">
          <MarkerIcon>
            <RiErrorWarningLine />
          </MarkerIcon>
          <MarkerContent>{message.text}</MarkerContent>
        </Marker>
        <Cards message={message} proposals={proposals} actions={actions} />
      </Reply>
    );
  }
  return (
    <Reply>
      <Steps message={message} />
      <Bubble variant="ghost">
        <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
      </Bubble>
      <Cards message={message} proposals={proposals} actions={actions} />
    </Reply>
  );
}

export function AssistantMessages({
  messages,
  proposals,
  actions,
  isThinking,
  onAsk,
}: {
  messages: ChatMessage[];
  proposals: Record<string, Proposal>;
  actions: ProposalActions;
  isThinking: boolean;
  onAsk: (text: string) => void;
}) {
  if (!messages.length) {
    return (
      <Empty className="flex-1">
        <EmptyHeader>
          <EmptyTitle>{ASSISTANT_COPY.EMPTY_TITLE}</EmptyTitle>
          <EmptyDescription>{ASSISTANT_COPY.EMPTY_DESCRIPTION}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex flex-col items-center gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <Button key={prompt} variant="outline" size="sm" onClick={() => onAsk(prompt)}>
              {prompt}
            </Button>
          ))}
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <MessageScrollerProvider>
      <MessageScroller className="min-h-0 flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent>
            {messages.map((message) => (
              <MessageScrollerItem key={message.id}>
                <Entry message={message} proposals={proposals} actions={actions} />
              </MessageScrollerItem>
            ))}
            {isThinking && (
              <MessageScrollerItem>
                <Reply>
                  <Marker className="text-muted-foreground">
                    <MarkerIcon>
                      <Spinner />
                    </MarkerIcon>
                    <MarkerContent>{ASSISTANT_COPY.THINKING}</MarkerContent>
                  </Marker>
                </Reply>
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
