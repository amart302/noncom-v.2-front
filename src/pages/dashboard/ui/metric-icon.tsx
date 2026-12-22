export function MetricIcon({ src }: { src: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(--surface-blue-tint)">
      <img src={src} alt="" />
    </span>
  );
}
