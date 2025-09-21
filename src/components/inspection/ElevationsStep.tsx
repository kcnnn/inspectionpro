'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Camera from '@/components/ui/camera'
import { Camera as CameraIcon, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react'

interface ElevationsStepProps {
  state: any
  send: any
}

const elevations = [
  { key: 'front', name: 'Front Elevation', description: 'Full front view of the building' },
  { key: 'right', name: 'Right Elevation', description: 'Full right side view' },
  { key: 'back', name: 'Back Elevation', description: 'Full back view of the building' },
  { key: 'left', name: 'Left Elevation', description: 'Full left side view' }
] as const

export default function ElevationsStep({ state, send }: ElevationsStepProps) {
  const [currentElevation, setCurrentElevation] = useState<'front' | 'right' | 'back' | 'left'>('front')
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const [showCamera, setShowCamera] = useState(false)

  const currentIndex = elevations.findIndex(e => e.key === currentElevation)
  const isLast = currentIndex === elevations.length - 1

  const handlePhotoCapture = (photoId: string) => {
    const newPhotos = { ...photos, [currentElevation]: photoId }
    setPhotos(newPhotos)
    
    send({ 
      type: 'ELEVATION_PHOTO', 
      elevation: currentElevation, 
      photoId 
    })

    setShowCamera(false)

    // Auto-advance to next elevation
    if (!isLast) {
      const nextElevation = elevations[currentIndex + 1].key
      setCurrentElevation(nextElevation)
    }
  }

  const handleTakePhoto = () => {
    setShowCamera(true)
  }

  const handleNext = () => {
    if (isLast) {
      // All elevations complete, move to next step
      send({ type: 'NEXT' })
    } else {
      const nextElevation = elevations[currentIndex + 1].key
      setCurrentElevation(nextElevation)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevElevation = elevations[currentIndex - 1].key
      setCurrentElevation(prevElevation)
    }
  }

  const getCurrentElevationData = () => {
    return elevations.find(e => e.key === currentElevation)!
  }

  const elevationData = getCurrentElevationData()

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CameraIcon className="h-6 w-6 mr-2 text-blue-600" />
            Exterior Elevations
          </CardTitle>
          <CardDescription>
            Capture 4 exterior elevation photos in order: Front, Right, Back, Left
          </CardDescription>
        </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress */}
        <div className="flex items-center justify-between">
          {elevations.map((elevation, index) => (
            <div key={elevation.key} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                photos[elevation.key] 
                  ? 'bg-green-100 text-green-800' 
                  : currentElevation === elevation.key
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {photos[elevation.key] ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              {index < elevations.length - 1 && (
                <div className={`w-8 h-0.5 mx-2 ${
                  photos[elevation.key] ? 'bg-green-300' : 'bg-gray-300'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Current Elevation */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {elevationData.name}
          </h3>
          <p className="text-gray-600 mb-4">
            {elevationData.description}
          </p>
          
          {photos[currentElevation] && (
            <div className="mb-4">
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Photo Captured
              </Badge>
            </div>
          )}
        </div>

        {/* Camera Interface */}
        <div className="bg-gray-100 rounded-lg p-8 text-center">
          <CameraIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">
            {photos[currentElevation] ? 'Photo captured successfully!' : 'Ready to capture photo'}
          </p>
          <Button
            onClick={handleTakePhoto}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            <CameraIcon className="h-4 w-4 mr-2" />
            {photos[currentElevation] ? 'Retake Photo' : 'Take Photo'}
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!photos[currentElevation]}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLast ? 'Continue to Roof Edge' : 'Next Elevation'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>

    {/* Camera Modal */}
    {showCamera && (
      <Camera
        onCapture={handlePhotoCapture}
        onClose={() => setShowCamera(false)}
        title={`Capture ${elevationData.name}`}
      />
    )}
  </>
  )
}
