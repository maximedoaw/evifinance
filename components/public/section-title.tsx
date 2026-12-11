import { cn } from "@/lib/utils";
import { categoryThemes, getCategoryTheme } from "@/lib/categories";

type SectionTitleProps = React.ComponentProps<"h2"> & {
  category?: string;
};

function SectionTitle({
  category,
  className,
  children,
  ...props
}: SectionTitleProps) {
  const theme = category ? categoryThemes[getCategoryTheme(category)] : null;

  return (
    <div className="mb-5 flex items-center gap-5">
      <span
        aria-hidden="true"
        className={cn("h-6 w-1 shrink-0 rounded-full", theme?.marker ?? "bg-editorial-accent")}
      />
      <h2
        className={cn("editorial-section-title min-w-0 text-brand", className)}
        {...props}
      >
        {children}
      </h2>
      <span
        aria-hidden="true"
        className={cn("h-px flex-1", theme?.divider ?? "bg-border")}
      />
    </div>
  );
}

export { SectionTitle };
