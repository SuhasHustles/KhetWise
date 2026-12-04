import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="panel p-10 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">That address does not match any page.</p>
      <Link to="/" className="btn btn-primary mt-5">Go to overview</Link>
    </div>
  )
}
