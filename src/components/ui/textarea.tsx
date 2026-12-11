import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldBase } from "./input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ className, invalid, rows = 4, ...props }, ref) {
  return <textarea ref={ref} rows={rows} aria-invalid={invalid || props["aria-invalid"]} className={cn(fieldBase, "min-h-20 resize-y px-3 py-2 text-sm", className)} {...props} />;
});
