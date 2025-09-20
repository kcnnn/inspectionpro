'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { FileText, Download, CheckCircle, AlertTriangle } from 'lucide-react'

interface ReviewStepProps {
  state: any
  send: any
  claim: any
}

export default function ReviewStep({ state, send, claim }: ReviewStepProps) {
  const [notes, setNotes] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateReport = async () => {
    setIsGenerating(true)
    
    try {
      // TODO: Implement actual report generation
      // This would call the API to generate the PDF report
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
      
      send({ type: 'REVIEW_COMPLETE', notes })
      send({ type: 'REPORT_GENERATED' })
    } catch (error) {
      console.error('Failed to generate report:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const context = state.context as any
  const roofTotaled = context.roofTotaled || false

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="h-6 w-6 mr-2 text-blue-600" />
          Review & Generate Report
        </CardTitle>
        <CardDescription>
          Review your inspection data and generate the final report
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Claim Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-2">Claim Information</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Policy Holder:</strong> {claim.policyHolderName}</p>
            <p><strong>Address:</strong> {claim.address}, {claim.city}, {claim.state}</p>
            <p><strong>Claim Number:</strong> {claim.claimNumber}</p>
            <p><strong>Loss Date:</strong> {new Date(claim.lossDate).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Inspection Summary */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Inspection Summary</h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Gear Check</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">All equipment confirmed</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Elevations</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {Object.keys(context.elevations || {}).length}/4 photos captured
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Roof Edge</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {context.roofEdge?.underlayment || 'Not documented'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Gutter</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {context.gutter ? `${context.gutter.widthInches}" x ${context.gutter.depthInches}"` : 'Not measured'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Accessories</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {context.accessories?.length || 0} accessories documented
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Test Squares</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">
                  {context.testSquares?.length || 0} squares tested
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Roof Totaled Status */}
        <div className={`rounded-md p-4 ${
          roofTotaled 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-center">
            {roofTotaled ? (
              <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
            ) : (
              <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
            )}
            <div>
              <h4 className={`font-medium ${
                roofTotaled ? 'text-red-900' : 'text-green-900'
              }`}>
                {roofTotaled ? 'Roof Totaled' : 'Roof Not Totaled'}
              </h4>
              <p className={`text-sm ${
                roofTotaled ? 'text-red-800' : 'text-green-800'
              }`}>
                {roofTotaled 
                  ? 'All test squares meet or exceed the 8-hit threshold'
                  : 'Test squares do not meet the threshold for totaling'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Accessories Summary */}
        {context.accessories && context.accessories.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Accessories Summary</h4>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-green-800">
                    Painted: {context.accessories.reduce((sum: number, acc: any) => sum + (acc.painted ? acc.count : 0), 0)}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-800">
                    Unpainted: {context.accessories.reduce((sum: number, acc: any) => sum + (acc.painted ? 0 : acc.count), 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Additional Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any additional notes or observations..."
            rows={4}
          />
        </div>

        {/* Generate Report */}
        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            onClick={() => send({ type: 'BACK' })}
          >
            Back to Test Squares
          </Button>
          
          <Button
            onClick={handleGenerateReport}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating Report...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
