'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Camera, CheckCircle, RotateCcw } from 'lucide-react'

interface RoofOverviewStepProps {
  state: any
  send: any
}

export default function RoofOverviewStep({ state, send }: RoofOverviewStepProps) {
  const [photos, setPhotos] = useState<string[]>([])
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  const handlePhotoCapture = () => {
    const newPhotoId = `roof_overview_${Date.now()}_${currentPhotoIndex}`
    const newPhotos = [...photos, newPhotoId]
    setPhotos(newPhotos)
    setCurrentPhotoIndex(photos.length + 1)
  }

  const handleNext = () => {
    send({
      type: 'ROOF_OVERVIEW_PHOTO',
      photoId: photos[photos.length - 1]
    })
  }

  const handlePrevious = () => {
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1)
    }
  }

  const minPhotos = 6
  const isComplete = photos.length >= minPhotos

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <RotateCcw className="h-6 w-6 mr-2 text-blue-600" />
          360° Roof Overview
        </CardTitle>
        <CardDescription>
          Take a complete 360° overview of the roof from multiple angles
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Photos Taken: {photos.length} / {minPhotos} minimum
            </h3>
            <Badge className={isComplete ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
              {isComplete ? 'Complete' : 'In Progress'}
            </Badge>
          </div>
          
          <div className="flex space-x-2">
            {Array.from({ length: minPhotos }, (_, i) => (
              <div
                key={i}
                className={`h-3 flex-1 rounded-full ${
                  i < photos.length 
                    ? 'bg-green-500' 
                    : i === photos.length 
                    ? 'bg-blue-500' 
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Current Photo */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">
            Photo {photos.length + 1} of {minPhotos} minimum
          </h3>
          <div className="bg-gray-100 rounded-lg p-8 text-center">
            <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              {photos.length === 0 
                ? 'Start at the front of the roof and work your way around'
                : `Continue around the roof - you're ${Math.round((photos.length / minPhotos) * 100)}% complete`
              }
            </p>
            <Button
              onClick={handlePhotoCapture}
              className="bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              <Camera className="h-4 w-4 mr-2" />
              Capture Photo
            </Button>
          </div>
        </div>

        {/* Photo Grid */}
        {photos.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Captured Photos</h3>
            <div className="grid grid-cols-3 gap-4">
              {photos.map((photoId, index) => (
                <div key={photoId} className="relative">
                  <div className="bg-gray-200 rounded-lg p-4 text-center">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Photo {index + 1}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="font-medium text-blue-900 mb-2">360° Overview Guidelines</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Start at the front of the roof</li>
            <li>• Move around the roof in a circle</li>
            <li>• Take at least 6 photos for complete coverage</li>
            <li>• Ensure each photo shows a different angle</li>
            <li>• Capture the entire roof structure in each photo</li>
          </ul>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={photos.length === 0}
          >
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!isComplete}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Continue to Accessories
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
