'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import CameraComponent from '@/components/ui/camera'
import { Camera as CameraIcon, CheckCircle, Ruler } from 'lucide-react'

interface GutterStepProps {
  state: any
  send: any
}

export default function GutterStep({ state, send }: GutterStepProps) {
  const [widthInches, setWidthInches] = useState<number>(0)
  const [depthInches, setDepthInches] = useState<number>(0)
  const [tapeVisible, setTapeVisible] = useState(false)
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [showCamera, setShowCamera] = useState(false)

  const handleNext = () => {
    send({
      type: 'GUTTER_COMPLETE',
      data: {
        widthInches,
        depthInches,
        tapeVisible,
        photoId
      }
    })
  }

  const handlePhotoCapture = (id: string) => {
    setPhotoId(id)
    setShowCamera(false)
  }

  const isValid = widthInches > 0 && depthInches > 0 && tapeVisible && photoId

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Ruler className="h-6 w-6 mr-2 text-blue-600" />
            Gutter Measurements
          </CardTitle>
          <CardDescription>
            Measure gutter dimensions with tape measure visible in photo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Gutter Photo with Tape Measure</h3>
            <div className="bg-gray-100 rounded-lg p-8 text-center">
              <CameraIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                Take a photo of the gutter with tape measure clearly visible
              </p>
              <Button
                onClick={() => setShowCamera(true)}
                className="bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <CameraIcon className="h-4 w-4 mr-2" />
                {photoId ? 'Retake Photo' : 'Capture Photo'}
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

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="width" className="text-base font-medium">
                Width (inches)
              </Label>
              <Input
                id="width"
                type="number"
                step="0.1"
                min="0"
                value={widthInches || ''}
                onChange={(e) => setWidthInches(parseFloat(e.target.value) || 0)}
                placeholder="0.0"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="depth" className="text-base font-medium">
                Depth (inches)
              </Label>
              <Input
                id="depth"
                type="number"
                step="0.1"
                min="0"
                value={depthInches || ''}
                onChange={(e) => setDepthInches(parseFloat(e.target.value) || 0)}
                placeholder="0.0"
                className="mt-2"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Photo Quality Check</h3>
            <div className="flex items-center space-x-3">
              <Switch
                id="tapeVisible"
                checked={tapeVisible}
                onCheckedChange={setTapeVisible}
              />
              <Label htmlFor="tapeVisible" className="text-base">
                Tape measure is clearly visible in photo
              </Label>
            </div>
          </div>

          {!isValid && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <p className="text-sm text-yellow-800">
                Please complete all measurements and confirm tape measure is visible before proceeding.
              </p>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={handleNext}
              disabled={!isValid}
              className="bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              Continue to Ridge Shingle
            </Button>
          </div>
        </CardContent>
      </Card>

      {showCamera && (
        <CameraComponent
          onCapture={handlePhotoCapture}
          onClose={() => setShowCamera(false)}
          title="Capture Gutter Photo"
        />
      )}
    </>
  )
}
