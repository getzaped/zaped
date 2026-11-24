import { RiCheckLine, RiFileCopyLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { useState } from "react";

export function Code({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative rounded-md bg-muted inset-ring inset-ring-border">
      <pre className="overflow-x-auto p-4 pr-14 font-mono text-xs leading-5">{code}</pre>
      <Button
        variant="ghost"
        size="icon-xs"
        className="absolute top-2 right-2"
        aria-label="Copy code"
        onClick={copy}
      >
        {copied ? <RiCheckLine /> : <RiFileCopyLine />}
      </Button>
    </div>
  );
}
