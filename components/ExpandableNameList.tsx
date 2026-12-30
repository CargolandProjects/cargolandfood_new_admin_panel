"use client";

import { useState } from "react";

interface ExpandableNameListProps {
  names?: string[];
  className?: string;
  itemClassName?: string;
  buttonClassName?: string;
  separator?: string;
  /**
   * "items" — each name in its own inline span (existing behavior).
   * "flow"  — names joined into a single text string for clean word-wrapping
   *           (recommended inside narrow table cells).
   */
  variant?: "items" | "flow";
}

export default function ExpandableNameList({
  names = [],
  className = "",
  itemClassName = "",
  buttonClassName = "ml-1.5 inline text-sm font-medium text-primary underline underline-offset-3 hover:text-gray-900 transition-colors",
  separator = ",",
  variant = "items",
}: ExpandableNameListProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (names.length === 0) return null;

  const hasMore = names.length > 1;
  const displayedNames = isExpanded ? names : names.slice(0, 1);

  const toggleButton = hasMore ? (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setIsExpanded((prev) => !prev);
      }}
      className={buttonClassName}
    >
      {isExpanded ? "Show less" : `+${names.length - 1} more`}
    </button>
  ) : null;

  if (variant === "flow") {
    return (
      <span className={`inline ${className}`} title={names.join(", ")}>
        {displayedNames.join(`${separator} `)}
        {toggleButton}
      </span>
    );
  }

  return (
    <span className={`inline ${className}`}>
      {displayedNames.map((name, idx) => (
        <span key={`${name}-${idx}`} className={`inline ${itemClassName}`}>
          {name}
          {idx < displayedNames.length - 1 && (
            <span className="mr-1 text-gray-500">{separator}</span>
          )}
        </span>
      ))}
      {toggleButton}
    </span>
  );
}
