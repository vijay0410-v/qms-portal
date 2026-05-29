import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ReactNode } from "react";

interface FieldWrapperProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export function FieldWrapper({
  label,
  htmlFor,
  required,
  error,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && (
        <p className="text-xs text-destructive" data-ocid="form.field_error">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Text Input ───────────────────────────────────────────────

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  type?: string;
  "data-ocid"?: string;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  disabled,
  type = "text",
  "data-ocid": dataOcid,
}: TextFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error}>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        data-ocid={dataOcid ?? `form.${id}.input`}
        className="bg-background"
      />
    </FieldWrapper>
  );
}

// ─── Date Field ───────────────────────────────────────────────

export function DateField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  disabled,
  "data-ocid": dataOcid,
}: Omit<TextFieldProps, "placeholder" | "type">) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error}>
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        data-ocid={dataOcid ?? `form.${id}.input`}
        className="bg-background"
      />
    </FieldWrapper>
  );
}

// ─── Textarea Field ───────────────────────────────────────────

interface TextareaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  rows?: number;
  "data-ocid"?: string;
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  disabled,
  rows = 4,
  "data-ocid": dataOcid,
}: TextareaFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error}>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        data-ocid={dataOcid ?? `form.${id}.textarea`}
        className="bg-background resize-none"
      />
    </FieldWrapper>
  );
}

// ─── Select Field ─────────────────────────────────────────────

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  "data-ocid"?: string;
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Select…",
  required,
  error,
  disabled,
  "data-ocid": dataOcid,
}: SelectFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error}>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          data-ocid={dataOcid ?? `form.${id}.select`}
          className="bg-background"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldWrapper>
  );
}
