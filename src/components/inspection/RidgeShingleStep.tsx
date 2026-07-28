'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import CameraComponent from '@/components/ui/camera'
import { Camera as CameraIcon, CheckCircle } from 'lucide-react'

interface RidgeShingleStepProps {
  state: any
  send: any
}

export default function RidgeShingleStep({ state, send }: RidgeShingleStepProps) {
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [showCamera, setShowCamera] = useState(false)

  const handleNext = () => {
    send({
      type: 'RIDGE_SHINGLE_PHOTO',
      photoId: photoId!
    })
  }

  const handlePhotoCapture = (id: string) => {
    setPhotoId(id)
    setShowCamera(false)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CameraIcon className="h-6 w-6 mr-2 text-blue-600" />
            Ridge Shingle
          </CardTitle>
          <CardDescription>
            Photograph the ridge shingle at the top of the roof
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Ridge Shingle Photo</h3>
            <div className="bg-gray-100 rounded-lg p-8 text-center">
              <CameraIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                Take a clear photo of the ridge shingle at the top ridge of the roof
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

          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h4 className="font-medium text-blue-900 mb-2">Photo Guidelines</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensure the ridge shingle is clearly visible</li>
              <li>• Capture the full width of the ridge</li>
              <li>• Avoid shadows and glare</li>
            </ul>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleNext}
              disabled={!photoId}
              className="bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              Continue to 360° Overview
            </Button>
          </div>
        </CardContent>
      </Card>

      {showCamera && (
        <CameraComponent
          onCapture={handlePhotoCapture}
          onClose={() => setShowCamera(false)}
          title="Capture Ridge Shingle Photo"
        />
      )}
    </>
  )
}
