import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

/** Built on the native dialog element, which handles focus trapping and Escape. */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label={title}
      className="m-auto max-h-[90dvh] w-[min(34rem,calc(100%-1.5rem))] animate-rise rounded-2xl bg-white p-0 text-ink backdrop:bg-paddy-950/60">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-5 py-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={() => ref.current.close()} aria-label="Close" className="rounded-lg p-2 hover:bg-mist"><X className="size-5" /></button>
      </div>
      {children}
    </dialog>
  )
}
