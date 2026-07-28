import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        photos: true,
        elevationSet: true,
        roofEdge: true,
        gutterMeasure: true,
        roofOverviewSet: true,
        accessories: true,
        slopes: {
          include: {
            testSquares: true
          }
        },
        reports: true
      }
    })

    if (!claim) {
      return NextResponse.json({ error: 'Claim not found' }, { status: 404 })
    }

    return NextResponse.json(claim)
  } catch (error) {
    console.error('Error fetching claim:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const claim = await prisma.claim.update({
      where: { id },
      data: {
        ...body,
        updatedAt: new Date()
      }
    })

    return NextResponse.json(claim)
  } catch (error) {
    console.error('Error updating claim:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
