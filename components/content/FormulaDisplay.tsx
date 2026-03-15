interface FormulaDisplayProps {
  formula: string;
  description?: string;
}

export function FormulaDisplay({ formula, description }: FormulaDisplayProps) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-3 my-3 text-center">
      <code className="text-accent-result text-sm font-mono">{formula}</code>
      {description && (
        <p className="text-xs text-text-secondary mt-2">{description}</p>
      )}
    </div>
  );
}
