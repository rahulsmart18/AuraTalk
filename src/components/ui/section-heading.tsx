import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: Props) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-wide premium-text">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight tab:text-4xl laptop:text-[2.5rem] desktop:text-[2.75rem] desktop:leading-tight">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground tab:text-lg desktop:text-xl desktop:leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}
