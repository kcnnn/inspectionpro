import { PrismaClient } from '@prisma/client'
import { pdf } from '@react-pdf/renderer'
import { InspectionReport } from '../src/lib/pdf-generator'
import { createElement } from 'react'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

async function generateDemoReport() {
  try {
    console.log('📄 Generating demo PDF report...')

    // Get the first claim with all related data
    const claim = await prisma.claim.findFirst({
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
      console.error('❌ No claims found. Run seed script first.')
      process.exit(1)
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

    // Save to file
    const outputPath = path.join(process.cwd(), 'demo-report.pdf')
    fs.writeFileSync(outputPath, pdfBuffer)

    console.log('✅ Demo report generated:', outputPath)
    console.log('📊 Report includes:')
    console.log(`   - Claim: ${claim.claimNumber}`)
    console.log(`   - Policy Holder: ${claim.policyHolderName}`)
    console.log(`   - Accessories: ${claim.accessories.length}`)
    console.log(`   - Test Squares: ${claim.slopes.flatMap(s => s.testSquares).length}`)
    console.log(`   - Roof Slopes: ${claim.slopes.length}`)

  } catch (error) {
    console.error('❌ Error generating demo report:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

generateDemoReport()
