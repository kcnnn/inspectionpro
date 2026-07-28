'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import CameraComponent from '@/components/ui/camera'
import { Camera as CameraIcon, CheckCircle } from 'lucide-react'

interface RoofEdgeStepProps {
  state: any
  send: any
}

export default function RoofEdgeStep({ state, send }: RoofEdgeStepProps) {
  const [underlayment, setUnderlayment] = useState<'felt' | 'double_felt' | 'synthetic'>('felt')
  const [iceWaterShield, setIceWaterShield] = useState(false)
  const [dripEdgePainted, setDripEdgePainted] = useState(false)
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [showCamera, setShowCamera] = useState(false)

  const handlePhotoCapture = (capturedPhotoId: string) => {
    setPhotoId(capturedPhotoId)
    setShowCamera(false)
  }

  const handleTakePhoto = () => {
    setShowCamera(true)
  }

  const handleNext = () => {
    send({
      type: 'ROOF_EDGE_COMPLETE',
      data: {
        underlayment,
        iceWaterShield,
        dripEdgePainted,
        photoId
      }
    })
  }


  return (
    <>
      <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CameraIcon className="h-6 w-6 mr-2 text-blue-600" />
          Roof Edge Inspection
        </CardTitle>
        <CardDescription>
          Document underlayment type, ice & water shield, and drip edge condition
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Photo Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Underlayment & Drip Edge Photo</h3>
          <div className="bg-gray-100 rounded-lg p-8 text-center">
            <CameraIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              {photoId ? 'Photo captured successfully!' : 'Take a photo of the roof edge showing underlayment and drip edge'}
            </p>
            <Button
              onClick={handleTakePhoto}
              className="bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              <CameraIcon className="h-4 w-4 mr-2" />
              {photoId ? 'Retake Photo' : 'Take Photo'}
            </Button>
            {photoId && (
              <div className="mt-4">
                <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Photo Captured
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Underlayment Type */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Underlayment Type</h3>
          <RadioGroup
            value={underlayment}
            onValueChange={(value) => setUnderlayment(value as any)}
            className="space-y-3"
          >
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="felt" id="felt" />
              <Label htmlFor="felt" className="text-base">Felt</Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="double_felt" id="double_felt" />
              <Label htmlFor="double_felt" className="text-base">Double Felt</Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="synthetic" id="synthetic" />
              <Label htmlFor="synthetic" className="text-base">Synthetic</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Ice & Water Shield */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Ice & Water Shield</h3>
          <div className="flex items-center space-x-3">
            <Switch
              id="iceWaterShield"
              checked={iceWaterShield}
              onCheckedChange={setIceWaterShield}
            />
            <Label htmlFor="iceWaterShield" className="text-base">
              Ice & water shield present
            </Label>
          </div>
        </div>

        {/* Drip Edge Painted */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Drip Edge Condition</h3>
          <div className="flex items-center space-x-3">
            <Switch
              id="dripEdgePainted"
              checked={dripEdgePainted}
              onCheckedChange={setDripEdgePainted}
            />
            <Label htmlFor="dripEdgePainted" className="text-base">
              Drip edge is painted
            </Label>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!photoId}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            Continue to Gutter
          </Button>
        </div>
      </CardContent>
    </Card>

    {/* Camera Modal */}
    {showCamera && (
      <CameraComponent
        onCapture={handlePhotoCapture}
        onClose={() => setShowCamera(false)}
        title="Capture Roof Edge Photo"
      />
    )}
  </>
  )
}
