interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-medium text-text">{title}</p>
      <p className="mt-1 max-w-xs text-sm leading-relaxed text-pretty text-text-muted">
        {description}
      </p>
    </div>
  );
}
