import { cn } from "@/lib/utils";

type SectionTitleProps = React.ComponentProps<"h2">;

function SectionTitle({ className, children, ...props }: SectionTitleProps) {
  return (
    <div className="mb-5 flex items-center gap-5">
      <h2
        className={cn("editorial-section-title min-w-0", className)}
        {...props}
      >
        {children}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}

export { SectionTitle };
