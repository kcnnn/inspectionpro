import { createMachine, assign } from 'xstate'

export interface InspectionContext {
  claimId?: string
  gearCheck: {
    chalk: boolean
    tapeMeasure: boolean
    ladder: boolean
  }
  elevations: {
    front?: string
    right?: string
    back?: string
    left?: string
  }
  roofEdge?: {
    underlayment: 'felt' | 'double_felt' | 'synthetic'
    iceWaterShield: boolean
    dripEdgePainted: boolean
    photoId?: string
  }
  gutter?: {
    widthInches: number
    depthInches: number
    tapeVisible: boolean
    photoId?: string
  }
  ridgeShingle?: {
    photoId?: string
  }
  roofOverview: string[]
  accessories: Array<{
    id: string
    type: 'ridge_vent' | 'metal_box_vent' | 'rain_cap' | 'pipe_jack' | 'chimney_cricket' | 'exhaust_vent' | 'other'
    painted: boolean
    count: number
    photoId?: string
    notes?: string
  }>
  slopes: Array<{
    id: string
    orientation: 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'
    pitch?: string
    notes?: string
  }>
  testSquares: Array<{
    id: string
    slopeId: string
    areaSqft: number
    hailImpacts: number
    photoId?: string
    passedThreshold: boolean
    notes?: string
  }>
  roofTotaled: boolean
  notes?: string
}

export type InspectionEvent =
  | { type: 'START'; claimId: string }
  | { type: 'GEAR_CHECK_COMPLETE'; gear: InspectionContext['gearCheck'] }
  | { type: 'ELEVATION_PHOTO'; elevation: keyof InspectionContext['elevations']; photoId: string }
  | { type: 'ROOF_EDGE_COMPLETE'; data: InspectionContext['roofEdge'] }
  | { type: 'GUTTER_COMPLETE'; data: InspectionContext['gutter'] }
  | { type: 'RIDGE_SHINGLE_PHOTO'; photoId: string }
  | { type: 'ROOF_OVERVIEW_PHOTO'; photoId: string }
  | { type: 'ROOF_OVERVIEW_COMPLETE' }
  | { type: 'ADD_ACCESSORY'; accessory: InspectionContext['accessories'][0] }
  | { type: 'UPDATE_ACCESSORY'; id: string; updates: Partial<InspectionContext['accessories'][0]> }
  | { type: 'ACCESSORIES_COMPLETE'; accessories: InspectionContext['accessories'] }
  | { type: 'ADD_SLOPE'; slope: InspectionContext['slopes'][0] }
  | { type: 'ADD_TEST_SQUARE'; testSquare: InspectionContext['testSquares'][0] }
  | { type: 'UPDATE_TEST_SQUARE'; id: string; updates: Partial<InspectionContext['testSquares'][0]> }
  | { type: 'TEST_SQUARES_COMPLETE'; slopes: InspectionContext['slopes']; testSquares: InspectionContext['testSquares']; roofTotaled: boolean }
  | { type: 'REVIEW_COMPLETE'; notes?: string }
  | { type: 'REPORT_GENERATED' }
  | { type: 'BACK' }
  | { type: 'SAVE_AND_EXIT' }

export const inspectionMachine = createMachine({
  id: 'inspection',
  initial: 'gearCheck',
  context: {
    gearCheck: {
      chalk: false,
      tapeMeasure: false,
      ladder: false
    },
    elevations: {},
    roofEdge: undefined,
    gutter: undefined,
    ridgeShingle: undefined,
    roofOverview: [],
    accessories: [],
    slopes: [],
    testSquares: [],
    roofTotaled: false,
    notes: undefined
  },
  states: {
    gearCheck: {
      on: {
        GEAR_CHECK_COMPLETE: {
          target: 'elevations',
          guard: ({ event }) =>
            event.gear.chalk && event.gear.tapeMeasure && event.gear.ladder,
          actions: assign({
            gearCheck: ({ event }) => event.gear
          })
        }
      }
    },
    elevations: {
      initial: 'front',
      states: {
        front: {
          on: {
            ELEVATION_PHOTO: {
              target: 'right',
              guard: ({ event }) => event.elevation === 'front',
              actions: assign({
                elevations: ({ context, event }) => ({
                  ...context.elevations,
                  front: event.photoId
                })
              })
            }
          }
        },
        right: {
          on: {
            ELEVATION_PHOTO: {
              target: 'back',
              guard: ({ event }) => event.elevation === 'right',
              actions: assign({
                elevations: ({ context, event }) => ({
                  ...context.elevations,
                  right: event.photoId
                })
              })
            }
          }
        },
        back: {
          on: {
            ELEVATION_PHOTO: {
              target: 'left',
              guard: ({ event }) => event.elevation === 'back',
              actions: assign({
                elevations: ({ context, event }) => ({
                  ...context.elevations,
                  back: event.photoId
                })
              })
            }
          }
        },
        left: {
          on: {
            ELEVATION_PHOTO: {
              target: '#inspection.roofEdge',
              guard: ({ event }) => event.elevation === 'left',
              actions: assign({
                elevations: ({ context, event }) => ({
                  ...context.elevations,
                  left: event.photoId
                })
              })
            }
          }
        }
      }
    },
    roofEdge: {
      on: {
        ROOF_EDGE_COMPLETE: {
          target: 'gutter',
          actions: assign({
            roofEdge: ({ event }) => event.data
          })
        }
      }
    },
    gutter: {
      on: {
        GUTTER_COMPLETE: {
          target: 'ridgeShingle',
          actions: assign({
            gutter: ({ event }) => event.data
          })
        }
      }
    },
    ridgeShingle: {
      on: {
        RIDGE_SHINGLE_PHOTO: {
          target: 'roofOverview',
          actions: assign({
            ridgeShingle: ({ event }) => ({ photoId: event.photoId })
          })
        }
      }
    },
    roofOverview: {
      on: {
        ROOF_OVERVIEW_PHOTO: {
          actions: assign({
            roofOverview: ({ context, event }) => [...context.roofOverview, event.photoId]
          })
        },
        ROOF_OVERVIEW_COMPLETE: {
          target: 'accessories',
          guard: ({ context }) => context.roofOverview.length >= 6
        }
      }
    },
    accessories: {
      on: {
        ADD_ACCESSORY: {
          actions: assign({
            accessories: ({ context, event }) => [...context.accessories, event.accessory]
          })
        },
        UPDATE_ACCESSORY: {
          actions: assign({
            accessories: ({ context, event }) =>
              context.accessories.map(acc =>
                acc.id === event.id ? { ...acc, ...event.updates } : acc
              )
          })
        },
        ACCESSORIES_COMPLETE: {
          target: 'testSquares',
          guard: ({ event }) => event.accessories.length > 0,
          actions: assign({
            accessories: ({ event }) => event.accessories
          })
        }
      }
    },
    testSquares: {
      on: {
        ADD_SLOPE: {
          actions: assign({
            slopes: ({ context, event }) => [...context.slopes, event.slope]
          })
        },
        ADD_TEST_SQUARE: {
          actions: assign({
            testSquares: ({ context, event }) => [...context.testSquares, event.testSquare]
          })
        },
        UPDATE_TEST_SQUARE: {
          actions: assign({
            testSquares: ({ context, event }) =>
              context.testSquares.map(ts =>
                ts.id === event.id ? { ...ts, ...event.updates } : ts
              )
          })
        },
        TEST_SQUARES_COMPLETE: {
          target: 'review',
          guard: ({ event }) => {
            const slopesWithSquares = new Set(event.testSquares.map(ts => ts.slopeId))
            return event.slopes.length > 0 &&
              event.slopes.every(slope => slopesWithSquares.has(slope.id))
          },
          actions: assign({
            slopes: ({ event }) => event.slopes,
            testSquares: ({ event }) => event.testSquares,
            roofTotaled: ({ event }) => event.roofTotaled
          })
        }
      }
    },
    review: {
      on: {
        REVIEW_COMPLETE: {
          target: 'generatingReport',
          actions: assign({
            notes: ({ event }) => event.notes
          })
        },
        BACK: {
          target: 'testSquares'
        }
      }
    },
    generatingReport: {
      on: {
        REPORT_GENERATED: {
          target: 'complete'
        }
      }
    },
    complete: {
      type: 'final'
    }
  }
})
