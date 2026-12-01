const colors = {
  'icon-text': 'var(--text-primary)',
  'icon-muted': 'var(--text-muted)',
  'icon-header': 'var(--header-text)',
  'icon-sidebar-active': 'var(--sidebar-active-text)',
};

export function IconFilters() {
  return (
    <svg className="icon-filters" width="0" height="0" aria-hidden="true">
      <defs className="icon-filters__definitions">
        {Object.entries(colors).map(([id, color]) => (
          <filter className="icon-filters__filter" key={id} id={id}>
            <feFlood className="icon-filters__color" floodColor={color} />
            <feComposite
              className="icon-filters__shape"
              in2="SourceAlpha"
              operator="in"
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
