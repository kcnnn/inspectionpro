'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Camera, CheckCircle, Plus, Trash2, AlertTriangle } from 'lucide-react'

interface TestSquaresStepProps {
  state: any
  send: any
}

const slopeOrientations = [
  { value: 'N', label: 'North' },
  { value: 'S', label: 'South' },
  { value: 'E', label: 'East' },
  { value: 'W', label: 'West' },
  { value: 'NE', label: 'Northeast' },
  { value: 'NW', label: 'Northwest' },
  { value: 'SE', label: 'Southeast' },
  { value: 'SW', label: 'Southwest' }
] as const

export default function TestSquaresStep({ state, send }: TestSquaresStepProps) {
  const [slopes, setSlopes] = useState<Array<{
    id: string
    orientation: string
    pitch?: string
    notes?: string
  }>>([])
  const [testSquares, setTestSquares] = useState<Array<{
    id: string
    slopeId: string
    areaSqft: number
    hailImpacts: number
    photoId?: string
    passedThreshold: boolean
    notes?: string
  }>>([])
  const [newSlope, setNewSlope] = useState({
    orientation: 'N',
    pitch: '',
    notes: ''
  })

  const handleAddSlope = () => {
    const slope = {
      id: `slope_${Date.now()}`,
      ...newSlope
    }
    setSlopes([...slopes, slope])
    setNewSlope({
      orientation: 'N',
      pitch: '',
      notes: ''
    })
  }

  const handleAddTestSquare = (slopeId: string) => {
    const testSquare = {
      id: `square_${Date.now()}`,
      slopeId,
      areaSqft: 100,
      hailImpacts: 0,
      passedThreshold: false
    }
    setTestSquares([...testSquares, testSquare])
  }

  const handleUpdateTestSquare = (id: string, updates: any) => {
    const updatedSquares = testSquares.map(square => {
      if (square.id === id) {
        const updated = { ...square, ...updates }
        updated.passedThreshold = updated.hailImpacts >= 8
        return updated
      }
      return square
    })
    setTestSquares(updatedSquares)
  }

  const handlePhotoCapture = (squareId: string) => {
    const photoId = `test_square_${squareId}_${Date.now()}`
    handleUpdateTestSquare(squareId, { photoId })
  }

  const handleNext = () => {
    // Send all slopes and test squares to the state machine
    slopes.forEach(slope => {
      send({
        type: 'ADD_SLOPE',
        slope
      })
    })
    
    testSquares.forEach(square => {
      send({
        type: 'ADD_TEST_SQUARE',
        testSquare: square
      })
    })
    
    send({ type: 'NEXT' })
  }

  const getSlopeTestSquares = (slopeId: string) => {
    return testSquares.filter(square => square.slopeId === slopeId)
  }

  const getSlopeResult = (slopeId: string) => {
    const squares = getSlopeTestSquares(slopeId)
    if (squares.length === 0) return null
    const allPassed = squares.every(square => square.passedThreshold)
    return allPassed ? 'PASS' : 'FAIL'
  }

  const allSlopesHaveSquares = slopes.length > 0 && slopes.every(slope => 
    getSlopeTestSquares(slope.id).length > 0
  )

  const roofTotaled = allSlopesHaveSquares && slopes.every(slope => 
    getSlopeResult(slope.id) === 'PASS'
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Camera className="h-6 w-6 mr-2 text-blue-600" />
          Test Squares
        </CardTitle>
        <CardDescription>
          Create 10'x10' test squares on each roof slope to test for hail impacts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Slope */}
        <div className="border rounded-lg p-4 space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Add Roof Slope</h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="orientation">Slope Orientation</Label>
              <select
                id="orientation"
                value={newSlope.orientation}
                onChange={(e) => setNewSlope({ ...newSlope, orientation: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                {slopeOrientations.map(orientation => (
                  <option key={orientation.value} value={orientation.value}>
                    {orientation.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="pitch">Pitch (optional)</Label>
              <Input
                id="pitch"
                value={newSlope.pitch}
                onChange={(e) => setNewSlope({ ...newSlope, pitch: e.target.value })}
                placeholder="e.g., 6/12"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="slopeNotes">Notes (optional)</Label>
            <Input
              id="slopeNotes"
              value={newSlope.notes}
              onChange={(e) => setNewSlope({ ...newSlope, notes: e.target.value })}
              placeholder="Additional notes about this slope..."
              className="mt-1"
            />
          </div>

          <Button
            onClick={handleAddSlope}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Slope
          </Button>
        </div>

        {/* Slopes and Test Squares */}
        {slopes.length > 0 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Roof Slopes & Test Squares</h3>
            
            {slopes.map((slope) => {
              const squares = getSlopeTestSquares(slope.id)
              const slopeResult = getSlopeResult(slope.id)
              
              return (
                <div key={slope.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">
                        {slopeOrientations.find(o => o.value === slope.orientation)?.label} Slope
                        {slope.pitch && ` (${slope.pitch})`}
                      </h4>
                      {slope.notes && (
                        <p className="text-sm text-gray-600">{slope.notes}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {slopeResult && (
                        <Badge className={slopeResult === 'PASS' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {slopeResult}
                        </Badge>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleAddTestSquare(slope.id)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Test Square
                      </Button>
                    </div>
                  </div>

                  {squares.length > 0 && (
                    <div className="space-y-3">
                      {squares.map((square) => (
                        <div key={square.id} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-4">
                                <div>
                                  <Label htmlFor={`hailImpacts_${square.id}`} className="text-sm">
                                    Hail Impacts
                                  </Label>
                                  <Input
                                    id={`hailImpacts_${square.id}`}
                                    type="number"
                                    min="0"
                                    value={square.hailImpacts}
                                    onChange={(e) => handleUpdateTestSquare(square.id, { 
                                      hailImpacts: parseInt(e.target.value) || 0 
                                    })}
                                    className="w-20 mt-1"
                                  />
                                </div>
                                
                                <div className="flex items-center space-x-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handlePhotoCapture(square.id)}
                                  >
                                    <Camera className="h-4 w-4 mr-1" />
                                    {square.photoId ? 'Retake' : 'Photo'}
                                  </Button>
                                  
                                  {square.photoId && (
                                    <div className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Photo
                                    </div>
                                  )}
                                </div>

                                <div className="text-sm">
                                  <span className={square.passedThreshold ? 'text-green-600' : 'text-red-600'}>
                                    {square.passedThreshold ? 'PASS' : 'FAIL'} (≥8 required)
                                  </span>
                                </div>
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setTestSquares(testSquares.filter(ts => ts.id !== square.id))}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Roof Totaled Status */}
        {roofTotaled && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
              <div>
                <h4 className="font-medium text-red-900">Roof Totaled</h4>
                <p className="text-sm text-red-800">
                  All slopes have test squares that meet or exceed the 8-hit threshold.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Validation */}
        {!allSlopesHaveSquares && slopes.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <p className="text-sm text-yellow-800">
              Each roof slope must have at least one test square before proceeding.
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!allSlopesHaveSquares}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            Continue to Review
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
