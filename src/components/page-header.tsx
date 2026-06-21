interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
      {description && (
        <p className="text-muted-foreground text-sm lg:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
