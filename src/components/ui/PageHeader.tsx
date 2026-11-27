interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="text-[1.625rem] leading-tight font-semibold tracking-[-0.02em] text-balance text-text sm:text-[1.75rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-xl text-[0.9375rem] leading-relaxed text-pretty text-text-secondary">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
