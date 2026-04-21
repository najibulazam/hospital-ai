import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "default" | "outline" | "ghost";
type ButtonSize = "default" | "sm" | "lg";

type ButtonVariantOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

export function buttonVariants({ variant = "default", size = "default", className }: ButtonVariantOptions = {}): string {
  const base =
    "inline-flex items-center justify-center rounded-xl font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50";

  const variantClass: Record<ButtonVariant, string> & { ghost: string } = {
    default: "bg-primary text-white shadow-sm hover:bg-primary/90",
    outline: "border border-primary/40 bg-transparent text-primary hover:border-primary hover:bg-primary/10",
    ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
  };

  const sizeClass: Record<ButtonSize, string> = {
    default: "h-11 px-5 text-sm",
    sm: "h-9 px-4 text-sm",
    lg: "h-12 px-6 text-base",
  };

  return cn(base, variantClass[variant as keyof typeof variantClass], sizeClass[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonVariantOptions;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />;
}
