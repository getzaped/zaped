import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Loader2 } from "lucide-react";
import type { FormEvent } from "react";

type TodoFormProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (text: string) => void;
  isPending: boolean;
};

export function TodoForm({ value, onChange, onSubmit, isPending }: TodoFormProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex items-center space-x-2">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Add a new task..."
        disabled={isPending}
      />
      <Button type="submit" disabled={isPending || !value.trim()}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
      </Button>
    </form>
  );
}
