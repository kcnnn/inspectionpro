'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useMachine } from '@xstate/react'
import { inspectionMachine, type InspectionContext } from '@/lib/inspection-machine'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ArrowLeft, Save, CheckCircle } from 'lucide-react'

// Import step components
import GearCheckStep from '@/components/inspection/GearCheckStep'
import ElevationsStep from '@/components/inspection/ElevationsStep'
import RoofEdgeStep from '@/components/inspection/RoofEdgeStep'
import GutterStep from '@/components/inspection/GutterStep'
import RidgeShingleStep from '@/components/inspection/RidgeShingleStep'
import RoofOverviewStep from '@/components/inspection/RoofOverviewStep'
import AccessoriesStep from '@/components/inspection/AccessoriesStep'
import TestSquaresStep from '@/components/inspection/TestSquaresStep'
import ReviewStep from '@/components/inspection/ReviewStep'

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

const steps = [
  { id: 'gearCheck', name: 'Gear Check', description: 'Confirm required equipment' },
  { id: 'elevations', name: 'Elevations', description: 'Capture 4 exterior photos' },
  { id: 'roofEdge', name: 'Roof Edge', description: 'Underlayment & drip edge' },
  { id: 'gutter', name: 'Gutter', description: 'Measure with tape visible' },
  { id: 'ridgeShingle', name: 'Ridge Shingle', description: 'Top ridge photo' },
  { id: 'roofOverview', name: '360° Overview', description: 'Complete roof circle' },
  { id: 'accessories', name: 'Accessories', description: 'Vents, caps, jacks' },
  { id: 'testSquares', name: 'Test Squares', description: 'Hail impact testing' },
  { id: 'review', name: 'Review', description: 'Final review & report' }
]

export default function InspectionPage() {
  const params = useParams()
  const router = useRouter()
  const claimId = params.id as string
  
  const [claim, setClaim] = useState<Claim | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [state, send] = useMachine(inspectionMachine, {
    context: {
      claimId,
      gearCheck: { chalk: false, tapeMeasure: false, ladder: false },
      elevations: {},
      roofOverview: [],
      accessories: [],
      slopes: [],
      testSquares: [],
      roofTotaled: false
    }
  })

  useEffect(() => {
    const fetchClaim = async () => {
      try {
        const { data, error } = await supabase
          .from('claims')
          .select('*')
          .eq('id', claimId)
          .single()

        if (error) {
          setError('Claim not found')
        } else {
          setClaim(data)
        }
      } catch (err) {
        setError('Failed to load claim')
      } finally {
        setIsLoading(false)
      }
    }

    fetchClaim()
  }, [claimId])

  const getCurrentStepIndex = () => {
    const currentState = state.value
    if (typeof currentState === 'string') {
      return steps.findIndex(step => step.id === currentState)
    }
    // Handle nested states like elevations.front
    if (typeof currentState === 'object') {
      const stateKey = Object.keys(currentState)[0]
      return steps.findIndex(step => step.id === stateKey)
    }
    return 0
  }

  const getProgress = () => {
    const currentIndex = getCurrentStepIndex()
    return ((currentIndex + 1) / steps.length) * 100
  }

  const handleSaveAndExit = async () => {
    try {
      await supabase
        .from('claims')
        .update({ 
          status: 'in_progress',
          updatedAt: new Date().toISOString()
        })
        .eq('id', claimId)
      
      router.push('/dashboard')
    } catch (err) {
      console.error('Failed to save claim:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading inspection...</p>
        </div>
      </div>
    )
  }

  if (error || !claim) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
              <p className="text-sm text-gray-500 mb-4">{error || 'Claim not found'}</p>
              <Button onClick={() => router.push('/dashboard')}>
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderCurrentStep = () => {
    const currentState = state.value

    switch (true) {
      case currentState === 'gearCheck':
        return <GearCheckStep state={state} send={send} />
      
      case currentState === 'elevations' || 
           (typeof currentState === 'object' && 'elevations' in currentState):
        return <ElevationsStep state={state} send={send} />
      
      case currentState === 'roofEdge':
        return <RoofEdgeStep state={state} send={send} />
      
      case currentState === 'gutter':
        return <GutterStep state={state} send={send} />
      
      case currentState === 'ridgeShingle':
        return <RidgeShingleStep state={state} send={send} />
      
      case currentState === 'roofOverview':
        return <RoofOverviewStep state={state} send={send} />
      
      case currentState === 'accessories':
        return <AccessoriesStep state={state} send={send} />
      
      case currentState === 'testSquares':
        return <TestSquaresStep state={state} send={send} />
      
      case currentState === 'review':
        return <ReviewStep state={state} send={send} claim={claim} />
      
      case currentState === 'generatingReport':
        return (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Generating Report</h3>
                <p className="mt-2 text-sm text-gray-500">Please wait while we create your inspection report...</p>
              </div>
            </CardContent>
          </Card>
        )
      
      case currentState === 'complete':
        return (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="mx-auto h-12 w-12 text-green-600" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Inspection Complete!</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Your inspection report has been generated and saved.
                </p>
                <div className="mt-6 space-x-4">
                  <Button onClick={() => router.push('/dashboard')}>
                    Back to Dashboard
                  </Button>
                  <Button variant="outline">
                    Download Report
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      
      default:
        return <GearCheckStep state={state} send={send} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={() => router.push('/dashboard')}
                className="mr-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {claim.policyHolderName}
                </h1>
                <p className="text-sm text-gray-600">
                  {claim.address}, {claim.city}, {claim.state} • Claim #{claim.claimNumber}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleSaveAndExit}
            >
              <Save className="h-4 w-4 mr-2" />
              Save & Exit
            </Button>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="mb-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Step {getCurrentStepIndex() + 1} of {steps.length}</span>
              <span>{Math.round(getProgress())}% Complete</span>
            </div>
          </div>
          <Progress value={getProgress()} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {renderCurrentStep()}
      </main>
    </div>
  )
}
