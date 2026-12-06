import { cn } from "@/lib/utils";

type ContainerProps = React.ComponentProps<"div">;

function Container({ className, ...props }: ContainerProps) {
  return (
    <div
      className={cn("editorial-container", className)}
      data-slot="editorial-container"
      {...props}
    />
  );
}

export { Container };
