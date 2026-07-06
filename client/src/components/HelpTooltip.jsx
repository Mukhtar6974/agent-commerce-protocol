import { useId } from "react";

export function HelpTooltip({ term, children, compact = false }) {
  const tooltipId = useId();
  return <span className={`help-tooltip ${compact ? "compact" : ""}`}>
    {!compact && <span className="help-term-label">{term}</span>}
    <button type="button" aria-describedby={tooltipId} aria-label={`What does ${term} mean?`}>?</button>
    <span className="help-tooltip-content" id={tooltipId} role="tooltip">
      <strong>{term}</strong>
      <span>{children}</span>
    </span>
  </span>;
}
