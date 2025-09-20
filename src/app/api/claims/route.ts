import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClaimSchema } from '@/lib/validations'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const adjusterId = searchParams.get('adjusterId')
    
    if (!adjusterId) {
      return NextResponse.json({ error: 'Adjuster ID required' }, { status: 400 })
    }

    const claims = await prisma.claim.findMany({
      where: { adjusterId },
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

    // Get user from Supabase
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const claim = await prisma.claim.create({
      data: {
        adjusterId: user.id,
        orgId: user.user_metadata?.org_id || user.id,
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
