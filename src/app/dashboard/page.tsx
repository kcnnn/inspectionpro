'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ClipboardList, Plus, ArrowRight } from 'lucide-react'

interface Claim {
  id: string
  policyHolderName: string
  address: string
  city: string
  state: string
  claimNumber: string
  lossDate: string
  status: 'draft' | 'in_progress' | 'complete'
}

const statusLabels: Record<Claim['status'], string> = {
  draft: 'Not Started',
  in_progress: 'In Progress',
  complete: 'Complete',
}

const statusColors: Record<Claim['status'], string> = {
  draft: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  complete: 'bg-green-100 text-green-800',
}

export default function DashboardPage() {
  const router = useRouter()
  const [claims, setClaims] = useState<Claim[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const res = await fetch('/api/claims')
        if (!res.ok) {
          throw new Error('Failed to load claims')
        }
        const data = await res.json()
        setClaims(data)
      } catch {
        setError('Could not connect to the database. Run `npm run db:seed` to create demo data.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchClaims()
  }, [])

  const handleNewClaim = async () => {
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyHolderName: 'New Policyholder',
          address: '456 Oak Avenue',
          city: 'Denver',
          state: 'CO',
          zip: '80203',
          claimNumber: `CLM-${Date.now().toString().slice(-6)}`,
          lossDate: new Date().toISOString().split('T')[0],
        }),
      })

      if (!res.ok) throw new Error('Failed to create claim')

      const claim = await res.json()
      router.push(`/claims/${claim.id}`)
    } catch {
      setError('Could not create a new claim. Check your database connection.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ClipboardList className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Inspection Pro</h1>
                <p className="text-sm text-gray-600">Hail damage exterior inspections</p>
              </div>
            </div>
            <Button onClick={handleNewClaim} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              New Inspection
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto" />
            <p className="mt-4 text-gray-600">Loading claims...</p>
          </div>
        ) : error ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={handleNewClaim} variant="outline">
                Try Creating a Claim
              </Button>
            </CardContent>
          </Card>
        ) : claims.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No inspections yet</h3>
              <p className="text-gray-600 mb-6">Create your first hail damage inspection to get started.</p>
              <Button onClick={handleNewClaim} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Start First Inspection
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Inspections</h2>
            {claims.map((claim) => (
              <Card
                key={claim.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/claims/${claim.id}`)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{claim.policyHolderName}</CardTitle>
                      <CardDescription>
                        {claim.address}, {claim.city}, {claim.state} · Claim #{claim.claimNumber}
                      </CardDescription>
                    </div>
                    <Badge className={statusColors[claim.status]}>
                      {statusLabels[claim.status]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Loss date: {new Date(claim.lossDate).toLocaleDateString()}
                    </span>
                    <Button variant="ghost" size="sm">
                      {claim.status === 'complete' ? 'View' : 'Continue'}
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
