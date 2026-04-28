/**
 * Prose wrapper for markdown-rendered content.
 * Applies the .prose class which is styled in globals.css.
 */
export function Prose({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`prose${className ? ` ${className}` : ""}`}>
      {children}
    </div>
  );
}
