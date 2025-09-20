import React from 'react'
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
    fontSize: 12,
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    borderBottom: '2 solid #2563eb',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
    borderBottom: '1 solid #e5e7eb',
    paddingBottom: 5,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    fontWeight: 'bold',
    width: 150,
    color: '#374151',
  },
  value: {
    flex: 1,
    color: '#6b7280',
  },
  table: {
    display: 'table',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
  },
  tableHeader: {
    backgroundColor: '#f3f4f6',
    fontWeight: 'bold',
  },
  tableCell: {
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: '#d1d5db',
    flex: 1,
  },
  statusBox: {
    padding: 10,
    marginBottom: 10,
    borderRadius: 4,
  },
  statusPass: {
    backgroundColor: '#dcfce7',
    border: '1 solid #16a34a',
  },
  statusFail: {
    backgroundColor: '#fef2f2',
    border: '1 solid #dc2626',
  },
  statusText: {
    fontWeight: 'bold',
  },
  statusPassText: {
    color: '#16a34a',
  },
  statusFailText: {
    color: '#dc2626',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 10,
    color: '#6b7280',
    borderTop: '1 solid #e5e7eb',
    paddingTop: 10,
  },
})

interface InspectionReportProps {
  claim: any
  inspectionData: any
}

export const InspectionReport: React.FC<InspectionReportProps> = ({ claim, inspectionData }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getTotalPaintedAccessories = () => {
    return inspectionData.accessories?.reduce((sum: number, acc: any) => 
      sum + (acc.painted ? acc.count : 0), 0) || 0
  }

  const getTotalUnpaintedAccessories = () => {
    return inspectionData.accessories?.reduce((sum: number, acc: any) => 
      sum + (acc.painted ? 0 : acc.count), 0) || 0
  }

  const getSlopeResults = () => {
    if (!inspectionData.slopes) return []
    
    return inspectionData.slopes.map((slope: any) => {
      const squares = inspectionData.testSquares?.filter((sq: any) => sq.slopeId === slope.id) || []
      const allPassed = squares.length > 0 && squares.every((sq: any) => sq.passedThreshold)
      return {
        ...slope,
        squares,
        result: allPassed ? 'PASS' : 'FAIL'
      }
    })
  }

  const slopeResults = getSlopeResults()
  const roofTotaled = slopeResults.length > 0 && slopeResults.every(sr => sr.result === 'PASS')

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Hail Damage Inspection Report</Text>
          <Text style={styles.subtitle}>Inspection Pro - Professional Assessment</Text>
        </View>

        {/* Claim Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Claim Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Policy Holder:</Text>
            <Text style={styles.value}>{claim.policyHolderName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Address:</Text>
            <Text style={styles.value}>{claim.address}, {claim.city}, {claim.state} {claim.zip}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Claim Number:</Text>
            <Text style={styles.value}>{claim.claimNumber}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Loss Date:</Text>
            <Text style={styles.value}>{formatDate(claim.lossDate)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Inspection Date:</Text>
            <Text style={styles.value}>{formatDate(new Date().toISOString())}</Text>
          </View>
        </View>

        {/* Roof Edge Findings */}
        {inspectionData.roofEdge && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Roof Edge Findings</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Underlayment Type:</Text>
              <Text style={styles.value}>{inspectionData.roofEdge.underlayment.replace('_', ' ').toUpperCase()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Ice & Water Shield:</Text>
              <Text style={styles.value}>{inspectionData.roofEdge.iceWaterShield ? 'Present' : 'Not Present'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Drip Edge Painted:</Text>
              <Text style={styles.value}>{inspectionData.roofEdge.dripEdgePainted ? 'Yes' : 'No'}</Text>
            </View>
          </View>
        )}

        {/* Gutter Measurements */}
        {inspectionData.gutter && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gutter Measurements</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Width:</Text>
              <Text style={styles.value}>{inspectionData.gutter.widthInches}"</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Depth:</Text>
              <Text style={styles.value}>{inspectionData.gutter.depthInches}"</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Tape Measure Visible:</Text>
              <Text style={styles.value}>{inspectionData.gutter.tapeVisible ? 'Yes' : 'No'}</Text>
            </View>
          </View>
        )}

        {/* Accessories Summary */}
        {inspectionData.accessories && inspectionData.accessories.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Roof Accessories</Text>
            <View style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <Text style={styles.tableCell}>Type</Text>
                <Text style={styles.tableCell}>Painted</Text>
                <Text style={styles.tableCell}>Count</Text>
              </View>
              {inspectionData.accessories.map((accessory: any, index: number) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{accessory.type.replace('_', ' ').toUpperCase()}</Text>
                  <Text style={styles.tableCell}>{accessory.painted ? 'Yes' : 'No'}</Text>
                  <Text style={styles.tableCell}>{accessory.count}</Text>
                </View>
              ))}
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Total Painted:</Text>
              <Text style={styles.value}>{getTotalPaintedAccessories()}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Total Unpainted:</Text>
              <Text style={styles.value}>{getTotalUnpaintedAccessories()}</Text>
            </View>
          </View>
        )}

        {/* Test Squares Results */}
        {slopeResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Test Squares Results</Text>
            {slopeResults.map((slope: any, index: number) => (
              <View key={index} style={{ marginBottom: 15 }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
                  {slope.orientation} Slope {slope.pitch && `(${slope.pitch})`}
                </Text>
                <View style={styles.table}>
                  <View style={[styles.tableRow, styles.tableHeader]}>
                    <Text style={styles.tableCell}>Square #</Text>
                    <Text style={styles.tableCell}>Hail Impacts</Text>
                    <Text style={styles.tableCell}>Status</Text>
                  </View>
                  {slope.squares.map((square: any, sqIndex: number) => (
                    <View key={sqIndex} style={styles.tableRow}>
                      <Text style={styles.tableCell}>{sqIndex + 1}</Text>
                      <Text style={styles.tableCell}>{square.hailImpacts}</Text>
                      <Text style={styles.tableCell}>
                        {square.passedThreshold ? 'PASS (≥8)' : 'FAIL (<8)'}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.statusBox, slope.result === 'PASS' ? styles.statusPass : styles.statusFail]}>
                  <Text style={[styles.statusText, slope.result === 'PASS' ? styles.statusPassText : styles.statusFailText]}>
                    Slope Result: {slope.result}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Final Decision */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Inspection Decision</Text>
          <View style={[styles.statusBox, roofTotaled ? styles.statusFail : styles.statusPass]}>
            <Text style={[styles.statusText, roofTotaled ? styles.statusFailText : styles.statusPassText]}>
              ROOF {roofTotaled ? 'TOTALED' : 'NOT TOTALED'}
            </Text>
          </View>
          <Text style={{ marginTop: 10, fontSize: 11, color: '#6b7280' }}>
            {roofTotaled 
              ? 'All roof slopes have test squares that meet or exceed the 8-hit threshold, indicating significant hail damage.'
              : 'Test squares do not meet the threshold for totaling the roof.'
            }
          </Text>
        </View>

        {/* Notes */}
        {inspectionData.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Notes</Text>
            <Text style={styles.value}>{inspectionData.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Generated by Inspection Pro on {formatDate(new Date().toISOString())} | 
          This report is confidential and intended for insurance purposes only.
        </Text>
      </Page>
    </Document>
  )
}
