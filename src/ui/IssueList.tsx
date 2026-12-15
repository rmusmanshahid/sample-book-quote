import type { Issue } from "@/contract/quote";

const unique = (messages: string[]) => [...new Set(messages)];

/**
 * The quote area's list of what stops a quote (SPEC §7): invalid entries under
 * "Fix these first:", then missing ones under "To see a quote:". A message
 * repeated on several lines is listed once.
 */
export function IssueList({ issues }: { issues: Issue[] }) {
  const invalid = unique(issues.filter((issue) => issue.kind === "invalid").map((issue) => issue.message));
  const missing = unique(issues.filter((issue) => issue.kind === "missing").map((issue) => issue.message));

  return (
    <div className="space-y-4 text-sm">
      {invalid.length > 0 && (
        <div>
          <p id="fix-first-heading" className="mb-1 text-neutral-600">
            Fix these first:
          </p>
          <ul aria-labelledby="fix-first-heading" className="list-disc space-y-1 pl-5 text-red-700">
            {invalid.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      {missing.length > 0 && (
        <div>
          <p id="to-see-heading" className="mb-1 text-neutral-600">
            To see a quote:
          </p>
          <ul aria-labelledby="to-see-heading" className="list-disc space-y-1 pl-5 text-neutral-700">
            {missing.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
