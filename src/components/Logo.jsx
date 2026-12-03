import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg text-white">
      <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#b7d96b" />
        <path d="M16 27V14" stroke="#12372a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M16 17C9 17 7 12 7 8c6 0 9 3 9 9ZM16 14c0-6 4-8 9-8 0 5-3 8-9 8Z" fill="#12372a" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">KhetWise</span>
    </Link>
  )
}
