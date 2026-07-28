import { NextRequest, NextResponse } from 'next/server'
import { createElement } from 'react'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'
import { pdf } from '@react-pdf/renderer'
import { InspectionReport } from '@/lib/pdf-generator'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ claimId: string }> }
) {
  try {
    const { claimId } = await params
    // Get the claim with all related data
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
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
        }
      }
    })

    if (!claim) {
      return NextResponse.json({ error: 'Claim not found' }, { status: 404 })
    }

    // Prepare inspection data for PDF
    const inspectionData = {
      roofEdge: claim.roofEdge,
      gutter: claim.gutterMeasure,
      accessories: claim.accessories,
      slopes: claim.slopes,
      testSquares: claim.slopes.flatMap(slope => slope.testSquares),
      notes: claim.notes
    }

    // Generate PDF
    const pdfDoc = createElement(InspectionReport, { claim, inspectionData })
    const pdfBuffer = await pdf(pdfDoc as Parameters<typeof pdf>[0]).toBuffer()

    // Upload to Supabase Storage
    const fileName = `inspection-report-${claim.claimNumber}-${Date.now()}.pdf`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('reports')
      .upload(fileName, pdfBuffer, {
        contentType: 'application/pdf',
        cacheControl: '3600'
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload report' }, { status: 500 })
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('reports')
      .getPublicUrl(fileName)

    // Save report record to database
    const report = await prisma.report.create({
      data: {
        claimId: claim.id,
        pdfStorageKey: uploadData.path,
        url: urlData.publicUrl
      }
    })

    // Update claim status
    await prisma.claim.update({
      where: { id: claim.id },
      data: {
        status: 'complete',
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      reportId: report.id,
      url: urlData.publicUrl,
      message: 'Report generated successfully'
    })

  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
