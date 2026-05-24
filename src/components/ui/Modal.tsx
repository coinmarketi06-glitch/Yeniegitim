import React from "react";
import { cn } from "@/utils/cn";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, children, className }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className={cn(
          "w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden relative",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({
  className,
  children,
  onClose,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { onClose?: () => void }) {
  return (
    <div
      className={cn("bg-slate-950 p-6 border-b border-slate-800 flex justify-between items-center", className)}
      {...props}
    >
      <div className="flex items-center gap-3">
        {children}
      </div>
      {onClose && (
        <button 
          onClick={onClose}
          className="text-slate-500 hover:text-white transition-colors text-sm font-bold"
        >
          Kapat
        </button>
      )}
    </div>
  );
}

export function ModalContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-8", className)} {...props}>
      {children}
    </div>
  );
}
