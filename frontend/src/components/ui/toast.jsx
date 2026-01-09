import * as React from "react"
import { cn } from "@/lib/utils"

const Toast = React.forwardRef(({ className, variant = "default", ...props }, ref) => {
    return (
        <div
            ref={ref}
            className={cn(
                "pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-lg border p-4 pr-6 shadow-lg transition-all",
                variant === "default" && "bg-slate-900 border-slate-800 text-white",
                variant === "success" && "bg-emerald-900/90 border-emerald-700 text-emerald-50",
                variant === "error" && "bg-red-900/90 border-red-700 text-red-50",
                variant === "warning" && "bg-amber-900/90 border-amber-700 text-amber-50",
                className
            )}
            {...props}
        />
    )
})
Toast.displayName = "Toast"

const ToastTitle = React.forwardRef(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("text-sm font-semibold", className)}
        {...props}
    />
))
ToastTitle.displayName = "ToastTitle"

const ToastDescription = React.forwardRef(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("text-sm opacity-90", className)}
        {...props}
    />
))
ToastDescription.displayName = "ToastDescription"

export { Toast, ToastTitle, ToastDescription }
