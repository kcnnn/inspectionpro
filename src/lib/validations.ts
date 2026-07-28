import { z } from 'zod'

// Auth schemas
export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organizationName: z.string().min(1, 'Organization name is required')
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

// Claim schemas
export const createClaimSchema = z.object({
  policyHolderName: z.string().min(1, 'Policy holder name is required'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(2, 'State is required').max(2, 'State must be 2 characters'),
  zip: z.string().min(5, 'ZIP code must be at least 5 characters'),
  claimNumber: z.string().min(1, 'Claim number is required'),
  lossDate: z.string().min(1, 'Loss date is required')
})

export const updateClaimSchema = createClaimSchema.partial()

// Gear check schema
export const gearCheckSchema = z.object({
  chalk: z.boolean(),
  tapeMeasure: z.boolean(),
  ladder: z.boolean()
}).refine(data => data.chalk && data.tapeMeasure && data.ladder, {
  message: 'All gear items are required',
  path: ['chalk']
})

// Elevation photo schema
export const elevationPhotoSchema = z.object({
  elevation: z.enum(['front', 'right', 'back', 'left']),
  photoId: z.string().min(1, 'Photo ID is required')
})

// Roof edge schema
export const roofEdgeSchema = z.object({
  underlayment: z.enum(['felt', 'double_felt', 'synthetic']),
  iceWaterShield: z.boolean(),
  dripEdgePainted: z.boolean(),
  photoId: z.string().optional()
})

// Gutter measurement schema
export const gutterMeasureSchema = z.object({
  widthInches: z.number().min(0.1, 'Width must be greater than 0'),
  depthInches: z.number().min(0.1, 'Depth must be greater than 0'),
  tapeVisible: z.boolean(),
  photoId: z.string().optional()
})

// Ridge shingle schema
export const ridgeShingleSchema = z.object({
  photoId: z.string().min(1, 'Photo ID is required')
})

// Roof overview schema
export const roofOverviewSchema = z.object({
  photoIds: z.array(z.string()).min(6, 'At least 6 photos required for 360° overview')
})

// Accessory schema
export const accessorySchema = z.object({
  type: z.enum(['ridge_vent', 'metal_box_vent', 'rain_cap', 'pipe_jack', 'chimney_cricket', 'exhaust_vent', 'other']),
  painted: z.boolean(),
  count: z.number().int().min(1, 'Count must be at least 1'),
  photoId: z.string().optional(),
  notes: z.string().optional()
})

// Slope schema
export const slopeSchema = z.object({
  orientation: z.enum(['N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW']),
  pitch: z.string().optional(),
  notes: z.string().optional()
})

// Test square schema
export const testSquareSchema = z.object({
  slopeId: z.string().min(1, 'Slope ID is required'),
  areaSqft: z.number().int().min(1, 'Area must be at least 1 sq ft').default(100),
  hailImpacts: z.number().int().min(0, 'Hail impacts cannot be negative'),
  photoId: z.string().optional(),
  notes: z.string().optional()
})

// Photo upload schema
export const photoUploadSchema = z.object({
  claimId: z.string().min(1, 'Claim ID is required'),
  step: z.enum(['ELEVATION', 'ROOF_EDGE', 'GUTTER', 'RIDGE_SHINGLE', 'ROOF_OVERVIEW', 'ACCESSORY', 'TEST_SQUARE']),
  subtype: z.string().min(1, 'Subtype is required'),
  file: z.instanceof(File, { message: 'File is required' })
})

// Report generation schema
export const reportGenerationSchema = z.object({
  claimId: z.string().min(1, 'Claim ID is required'),
  includePhotos: z.boolean().default(true),
  includeTestSquares: z.boolean().default(true),
  includeAccessories: z.boolean().default(true)
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type CreateClaimInput = z.infer<typeof createClaimSchema>
export type UpdateClaimInput = z.infer<typeof updateClaimSchema>
export type GearCheckInput = z.infer<typeof gearCheckSchema>
export type ElevationPhotoInput = z.infer<typeof elevationPhotoSchema>
export type RoofEdgeInput = z.infer<typeof roofEdgeSchema>
export type GutterMeasureInput = z.infer<typeof gutterMeasureSchema>
export type RidgeShingleInput = z.infer<typeof ridgeShingleSchema>
export type RoofOverviewInput = z.infer<typeof roofOverviewSchema>
export type AccessoryInput = z.infer<typeof accessorySchema>
export type SlopeInput = z.infer<typeof slopeSchema>
export type TestSquareInput = z.infer<typeof testSquareSchema>
export type PhotoUploadInput = z.infer<typeof photoUploadSchema>
export type ReportGenerationInput = z.infer<typeof reportGenerationSchema>
