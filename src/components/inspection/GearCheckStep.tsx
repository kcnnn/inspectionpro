'use client'

import { useState, useEffect } from 'react'
import { StateValue } from 'xstate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { CheckCircle, AlertCircle } from 'lucide-react'

interface GearCheckStepProps {
  state: any
  send: any
}

export default function GearCheckStep({ state, send }: GearCheckStepProps) {
  const [gear, setGear] = useState({
    chalk: false,
    tapeMeasure: false,
    ladder: false
  })

  useEffect(() => {
    console.log('Gear state updated:', gear)
  }, [gear])

  const handleGearChange = (item: keyof typeof gear, checked: boolean) => {
    const newGear = { ...gear, [item]: checked }
    console.log('Updating gear:', newGear)
    setGear(newGear)
  }

  const handleNext = () => {
    console.log('Sending gear check complete with gear:', gear)
    if (!gear) {
      console.error('Gear is undefined!')
      return
    }
    
    // Ensure we have a valid gear object
    const gearData = {
      chalk: gear.chalk || false,
      tapeMeasure: gear.tapeMeasure || false,
      ladder: gear.ladder || false
    }
    
    console.log('Sending gear data:', gearData)
    send({ type: 'GEAR_CHECK_COMPLETE', gear: gearData })
  }

  const allGearChecked = gear && gear.chalk && gear.tapeMeasure && gear.ladder

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CheckCircle className="h-6 w-6 mr-2 text-blue-600" />
          Gear Check
        </CardTitle>
        <CardDescription>
          Confirm you have all required equipment before starting the inspection
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="chalk"
              checked={gear?.chalk || false}
              onCheckedChange={(checked) => handleGearChange('chalk', checked as boolean)}
            />
            <Label htmlFor="chalk" className="text-lg">
              Chalk for marking test squares
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="tapeMeasure"
              checked={gear?.tapeMeasure || false}
              onCheckedChange={(checked) => handleGearChange('tapeMeasure', checked as boolean)}
            />
            <Label htmlFor="tapeMeasure" className="text-lg">
              Tape measure for gutter measurements
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="ladder"
              checked={gear?.ladder || false}
              onCheckedChange={(checked) => handleGearChange('ladder', checked as boolean)}
            />
            <Label htmlFor="ladder" className="text-lg">
              Ladder for roof access
            </Label>
          </div>
        </div>

        {!allGearChecked && (
          <div className="flex items-center p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
            <p className="text-sm text-yellow-800">
              All equipment is required to proceed with the inspection.
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!allGearChecked}
            className="bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            Continue to Elevations
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
