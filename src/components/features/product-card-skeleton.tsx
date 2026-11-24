export function ProductCardSkeleton({ index }: { index: number }) {
  return (
    <article className="skeleton-card" aria-hidden="true">
      <div className={`skeleton-image skeleton-tone-${index % 3}`}><span className="skeleton-image-mark" /></div>
      <div className="skeleton-copy">
        <span className="skeleton-line skeleton-line-short" />
        <span className="skeleton-line skeleton-line-title" />
        <span className="skeleton-line skeleton-line-medium" />
        <span className="skeleton-divider" />
        <div className="skeleton-bottom"><span className="skeleton-line skeleton-line-price" /><span className="skeleton-button" /></div>
      </div>
    </article>
  );
}
