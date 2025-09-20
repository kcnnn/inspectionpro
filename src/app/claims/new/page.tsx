'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClaimSchema, type CreateClaimInput } from '@/lib/validations'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save } from 'lucide-react'

export default function NewClaimPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateClaimInput>({
    resolver: zodResolver(createClaimSchema)
  })

  const onSubmit = async (data: CreateClaimInput) => {
    setIsLoading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setError('You must be signed in to create a claim')
        return
      }

      const { data: claim, error: claimError } = await supabase
        .from('claims')
        .insert({
          adjusterId: user.id,
          orgId: user.user_metadata?.org_id || user.id, // Fallback to user ID if no org_id
          policyHolderName: data.policyHolderName,
          address: data.address,
          city: data.city,
          state: data.state,
          zip: data.zip,
          claimNumber: data.claimNumber,
          lossDate: new Date(data.lossDate).toISOString(),
          status: 'draft'
        })
        .select()
        .single()

      if (claimError) {
        setError(claimError.message)
      } else {
        // Redirect to the inspection wizard
        router.push(`/claims/${claim.id}`)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">New Claim</h1>
              <p className="text-sm text-gray-600">Create a new hail damage inspection claim</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Claim Information</CardTitle>
            <CardDescription>
              Enter the basic information for this hail damage inspection claim
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="policyHolderName">Policy Holder Name</Label>
                  <Input
                    id="policyHolderName"
                    type="text"
                    {...register('policyHolderName')}
                    className={errors.policyHolderName ? 'border-red-500' : ''}
                    placeholder="John Doe"
                  />
                  {errors.policyHolderName && (
                    <p className="mt-1 text-sm text-red-600">{errors.policyHolderName.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    type="text"
                    {...register('address')}
                    className={errors.address ? 'border-red-500' : ''}
                    placeholder="123 Main Street"
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    type="text"
                    {...register('city')}
                    className={errors.city ? 'border-red-500' : ''}
                    placeholder="Denver"
                  />
                  {errors.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    type="text"
                    maxLength={2}
                    {...register('state')}
                    className={errors.state ? 'border-red-500' : ''}
                    placeholder="CO"
                  />
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    type="text"
                    {...register('zip')}
                    className={errors.zip ? 'border-red-500' : ''}
                    placeholder="80202"
                  />
                  {errors.zip && (
                    <p className="mt-1 text-sm text-red-600">{errors.zip.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="claimNumber">Claim Number</Label>
                  <Input
                    id="claimNumber"
                    type="text"
                    {...register('claimNumber')}
                    className={errors.claimNumber ? 'border-red-500' : ''}
                    placeholder="CLM-2024-001"
                  />
                  {errors.claimNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.claimNumber.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="lossDate">Loss Date</Label>
                  <Input
                    id="lossDate"
                    type="date"
                    {...register('lossDate')}
                    className={errors.lossDate ? 'border-red-500' : ''}
                  />
                  {errors.lossDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.lossDate.message}</p>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? (
                    'Creating...'
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Create Claim & Start Inspection
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
