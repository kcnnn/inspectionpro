import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create demo organization
  const organization = await prisma.organization.create({
    data: {
      name: 'Demo Insurance Company'
    }
  })

  console.log('✅ Created organization:', organization.name)

  // Create demo user
  const user = await prisma.user.create({
    data: {
      orgId: organization.id,
      email: 'demo@inspectionpro.com',
      role: 'adjuster'
    }
  })

  console.log('✅ Created user:', user.email)

  // Create demo claim
  const claim = await prisma.claim.create({
    data: {
      orgId: organization.id,
      adjusterId: user.id,
      policyHolderName: 'John Smith',
      address: '123 Main Street',
      city: 'Denver',
      state: 'CO',
      zip: '80202',
      claimNumber: 'CLM-2024-001',
      lossDate: new Date('2024-01-15'),
      status: 'draft'
    }
  })

  console.log('✅ Created claim:', claim.claimNumber)

  // Create elevation set
  await prisma.elevationSet.create({
    data: {
      claimId: claim.id
    }
  })

  // Create roof edge data
  await prisma.roofEdge.create({
    data: {
      claimId: claim.id,
      underlayment: 'synthetic',
      iceWaterShield: true,
      dripEdgePainted: false
    }
  })

  // Create gutter measurement
  await prisma.gutterMeasure.create({
    data: {
      claimId: claim.id,
      widthInches: 5.5,
      depthInches: 4.0,
      tapeVisible: true
    }
  })

  // Create roof overview set
  await prisma.roofOverviewSet.create({
    data: {
      claimId: claim.id
    }
  })

  // Create sample accessories
  await prisma.roofAccessory.createMany({
    data: [
      {
        claimId: claim.id,
        type: 'ridge_vent',
        painted: true,
        count: 2
      },
      {
        claimId: claim.id,
        type: 'metal_box_vent',
        painted: false,
        count: 4
      },
      {
        claimId: claim.id,
        type: 'pipe_jack',
        painted: true,
        count: 1
      }
    ]
  })

  // Create roof slopes
  const northSlope = await prisma.roofSlope.create({
    data: {
      claimId: claim.id,
      orientation: 'N',
      pitch: '6/12',
      notes: 'North-facing slope with moderate pitch'
    }
  })

  const southSlope = await prisma.roofSlope.create({
    data: {
      claimId: claim.id,
      orientation: 'S',
      pitch: '6/12',
      notes: 'South-facing slope with moderate pitch'
    }
  })

  // Create test squares
  await prisma.testSquare.createMany({
    data: [
      {
        claimId: claim.id,
        slopeId: northSlope.id,
        areaSqft: 100,
        hailImpacts: 12,
        passedThreshold: true
      },
      {
        claimId: claim.id,
        slopeId: northSlope.id,
        areaSqft: 100,
        hailImpacts: 8,
        passedThreshold: true
      },
      {
        claimId: claim.id,
        slopeId: southSlope.id,
        areaSqft: 100,
        hailImpacts: 6,
        passedThreshold: false
      },
      {
        claimId: claim.id,
        slopeId: southSlope.id,
        areaSqft: 100,
        hailImpacts: 4,
        passedThreshold: false
      }
    ]
  })

  console.log('✅ Created sample inspection data')

  console.log('🎉 Database seeded successfully!')
  console.log('\nDemo credentials:')
  console.log('Email: demo@inspectionpro.com')
  console.log('Password: (set up Supabase Auth)')
  console.log('\nClaim ID:', claim.id)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
