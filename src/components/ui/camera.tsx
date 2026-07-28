'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Camera as CameraIcon, RotateCcw, X } from 'lucide-react'

interface CameraProps {
  onCapture: (photoId: string) => void
  onClose: () => void
  title?: string
}

export default function CameraCapture({ onCapture, onClose, title = "Take Photo" }: CameraProps) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const startCamera = useCallback(async () => {
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      console.error('Error accessing camera:', err)
      setError('Unable to access camera. Please check permissions.')
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
  }, [stream])

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return

    setIsCapturing(true)
    
    try {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      if (!context) return

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Convert to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob)
        }, 'image/jpeg', 0.8)
      })

      // Create a unique photo ID
      const photoId = `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // In a real app, you would upload this to your storage service
      // For now, we'll create a data URL
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = reader.result as string
        // Store in localStorage for demo purposes
        localStorage.setItem(`photo_${photoId}`, dataUrl)
        onCapture(photoId)
      }
      reader.readAsDataURL(blob)

    } catch (err) {
      console.error('Error capturing photo:', err)
      setError('Failed to capture photo. Please try again.')
    } finally {
      setIsCapturing(false)
    }
  }, [onCapture])

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-white hover:bg-gray-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-md">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="relative">
            {!stream ? (
              <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <CameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400 mb-4">Camera not started</p>
                  <Button onClick={startCamera} className="w-full">
                    Start Camera
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video rounded-lg bg-gray-900"
                />
                <canvas
                  ref={canvasRef}
                  className="hidden"
                />
              </div>
            )}

            {stream && (
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={capturePhoto}
                  disabled={isCapturing}
                  className="flex-1"
                >
                  {isCapturing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Capturing...
                    </>
                  ) : (
                    <>
                      <CameraIcon className="h-4 w-4 mr-2" />
                      Capture Photo
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={startCamera}
                  className="px-3"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="mt-4 text-xs text-gray-500">
            <p>• Position the camera to capture the full elevation</p>
            <p>• Ensure good lighting and clear visibility</p>
            <p>• Tap "Capture Photo" when ready</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
