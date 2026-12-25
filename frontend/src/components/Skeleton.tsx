interface Props { className?: string }

export default function Skeleton({ className = 'h-4 w-full' }: Props) {
  return <div aria-hidden="true" className={`tf-skeleton ${className}`} />
}
