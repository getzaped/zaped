import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Spinner } from "@zaped/ui/components/spinner";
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
        {isPending ? <Spinner /> : "Add"}
      </Button>
    </form>
  );
}
