export default function PageHeader({ title, children, actions }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-muted">{children}</p>
      </div>
      {actions}
    </div>
  )
}
