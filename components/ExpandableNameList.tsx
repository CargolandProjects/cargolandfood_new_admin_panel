"use client";

import { useState } from "react";

interface ExpandableNameListProps {
  names?: string[];
  className?: string;
  itemClassName?: string;
  buttonClassName?: string;
  separator?: string;
}

export default function ExpandableNameList({
  names = [],
  className = "",
  itemClassName = "",
  buttonClassName = "ml-1.5 inline text-sm font-medium text-primary underline underline-offset-3 hover:text-gray-900 transition-colors",
  separator = ",",
}: ExpandableNameListProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (names.length === 0) return null;

  const hasMore = names.length > 1;
  const displayedNames = isExpanded ? names : names.slice(0, 1);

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

      {hasMore && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className={buttonClassName}
        >
          {isExpanded ? "Show less" : `+${names.length - 1} more`}
        </button>
      )}
    </span>
  );
}
