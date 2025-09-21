import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClaimSchema } from '@/lib/validations'

export async function GET(request: NextRequest) {
  try {
    // Get demo user ID
    const demoUser = await prisma.user.findUnique({
      where: { email: 'demo@inspectionpro.com' }
    })

    if (!demoUser) {
      return NextResponse.json({ error: 'Demo user not found' }, { status: 404 })
    }

    const claims = await prisma.claim.findMany({
      where: { adjusterId: demoUser.id },
      orderBy: { createdAt: 'desc' },
      include: {
        photos: true,
        reports: true
      }
    })

    return NextResponse.json(claims)
  } catch (error) {
    console.error('Error fetching claims:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createClaimSchema.parse(body)

    // Get demo user
    const demoUser = await prisma.user.findUnique({
      where: { email: 'demo@inspectionpro.com' }
    })

    if (!demoUser) {
      return NextResponse.json({ error: 'Demo user not found' }, { status: 404 })
    }

    const claim = await prisma.claim.create({
      data: {
        adjusterId: demoUser.id,
        orgId: demoUser.orgId,
        ...validatedData,
        lossDate: new Date(validatedData.lossDate)
      }
    })

    return NextResponse.json(claim, { status: 201 })
  } catch (error) {
    console.error('Error creating claim:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid input data' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
