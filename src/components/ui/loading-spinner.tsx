import { FlowerIcon } from "@/components/ui/icons";

export function LoadingSpinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="harvest-loading" role="status" aria-label={label}>
      <span className="harvest-loading-mark"><FlowerIcon /></span>
      <span className="harvest-loading-label">Harvest &amp; Home</span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
