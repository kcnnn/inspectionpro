import { redirect } from 'next/navigation'

export default function HomePage() {
  // Redirect directly to inspection wizard with demo claim
  redirect('/claims/cmfsxceub0004rzwfqso8zrns')
}