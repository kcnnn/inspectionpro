'use client'

import { useState } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Camera, CheckCircle, Plus, Trash2 } from 'lucide-react'

interface AccessoriesStepProps {
  state: any
  send: any
}

const accessoryTypes = [
  { value: 'ridge_vent', label: 'Ridge Vent' },
  { value: 'metal_box_vent', label: 'Metal Box Vent' },
  { value: 'rain_cap', label: 'Rain Cap' },
  { value: 'pipe_jack', label: 'Pipe Jack' },
  { value: 'chimney_cricket', label: 'Chimney Cricket' },
  { value: 'exhaust_vent', label: 'Exhaust Vent' },
  { value: 'other', label: 'Other' }
] as const

export default function AccessoriesStep({ state, send }: AccessoriesStepProps) {
  const [accessories, setAccessories] = useState<Array<{
    id: string
    type: string
    painted: boolean
    count: number
    photoId?: string
    notes?: string
  }>>([])
  const [newAccessory, setNewAccessory] = useState({
    type: 'ridge_vent',
    painted: false,
    count: 1,
    notes: ''
  })

  const handleAddAccessory = () => {
    const accessory = {
      id: `accessory_${Date.now()}`,
      ...newAccessory
    }
    setAccessories([...accessories, accessory])
    setNewAccessory({
      type: 'ridge_vent',
      painted: false,
      count: 1,
      notes: ''
    })
  }

  const handleUpdateAccessory = (id: string, updates: any) => {
    setAccessories(accessories.map(acc => 
      acc.id === id ? { ...acc, ...updates } : acc
    ))
  }

  const handleRemoveAccessory = (id: string) => {
    setAccessories(accessories.filter(acc => acc.id !== id))
  }

  const handlePhotoCapture = (accessoryId: string) => {
    const photoId = `accessory_${accessoryId}_${Date.now()}`
    handleUpdateAccessory(accessoryId, { photoId })
  }

  const handleNext = () => {
    // Send all accessories to the state machine
    accessories.forEach(accessory => {
      send({
        type: 'ADD_ACCESSORY',
        accessory
      })
    })
    send({ type: 'NEXT' })
  }

  const paintedCount = accessories.reduce((sum, acc) => sum + (acc.painted ? acc.count : 0), 0)
  const unpaintedCount = accessories.reduce((sum, acc) => sum + (acc.painted ? 0 : acc.count), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Camera className="h-6 w-6 mr-2 text-blue-600" />
          Roof Accessories
        </CardTitle>
        <CardDescription>
          Document and count all roof accessories, noting which are painted
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Accessory */}
        <div className="border rounded-lg p-4 space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Add Accessory</h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="type">Accessory Type</Label>
              <select
                id="type"
                value={newAccessory.type}
                onChange={(e) => setNewAccessory({ ...newAccessory, type: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                {accessoryTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="count">Count</Label>
              <Input
                id="count"
                type="number"
                min="1"
                value={newAccessory.count}
                onChange={(e) => setNewAccessory({ ...newAccessory, count: parseInt(e.target.value) || 1 })}
                className="mt-1"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Switch
              id="painted"
              checked={newAccessory.painted}
              onCheckedChange={(checked) => setNewAccessory({ ...newAccessory, painted: checked })}
            />
            <Label htmlFor="painted">Painted</Label>
          </div>

          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              value={newAccessory.notes}
              onChange={(e) => setNewAccessory({ ...newAccessory, notes: e.target.value })}
              placeholder="Additional notes..."
              className="mt-1"
            />
          </div>

          <Button
            onClick={handleAddAccessory}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Accessory
          </Button>
        </div>

        {/* Accessories List */}
        {accessories.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Added Accessories</h3>
            
            {/* Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-green-800">Painted: {paintedCount}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-800">Unpainted: {unpaintedCount}</span>
                </div>
              </div>
            </div>

            {/* Accessory Cards */}
            <div className="space-y-3">
              {accessories.map((accessory) => (
                <div key={accessory.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium">
                          {accessoryTypes.find(t => t.value === accessory.type)?.label}
                        </h4>
                        <Badge className={accessory.painted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {accessory.painted ? 'Painted' : 'Unpainted'}
                        </Badge>
                        <Badge variant="outline">
                          Count: {accessory.count}
                        </Badge>
                      </div>
                      
                      {accessory.notes && (
                        <p className="text-sm text-gray-600 mb-2">{accessory.notes}</p>
                      )}

                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePhotoCapture(accessory.id)}
                        >
                          <Camera className="h-4 w-4 mr-1" />
                          {accessory.photoId ? 'Retake Photo' : 'Take Photo'}
                        </Button>
                        
                        {accessory.photoId && (
                          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Photo Captured
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRemoveAccessory(accessory.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={accessories.length === 0}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            Continue to Test Squares
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
