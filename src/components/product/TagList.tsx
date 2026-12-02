type TagListProps = { title: string; items: string[]; emptyLabel: string; monospace?: boolean };

export function TagList({ title, items, emptyLabel, monospace = false }: TagListProps) {
  return (
    <div className="border-t border-rule py-2.5">
      <h3 className="text-sm font-bold uppercase tracking-wide">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-ink-muted">{emptyLabel}</p>
      ) : (
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li key={item} className={`rounded border border-rule bg-paper px-2 py-0.5 text-sm ${monospace ? 'font-mono' : ''}`}>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
