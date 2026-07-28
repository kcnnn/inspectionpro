import { createMachine, assign } from 'xstate'

export interface InspectionContext {
  claimId?: string
  gearCheck: {
    chalk: boolean
    tapeMeasure: boolean
    ladder: boolean
  }
  elevations: {
    front?: string // photo ID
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
  roofOverview: string[] // photo IDs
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
  | { type: 'ADD_ACCESSORY'; accessory: InspectionContext['accessories'][0] }
  | { type: 'UPDATE_ACCESSORY'; id: string; updates: Partial<InspectionContext['accessories'][0]> }
  | { type: 'ADD_SLOPE'; slope: InspectionContext['slopes'][0] }
  | { type: 'ADD_TEST_SQUARE'; testSquare: InspectionContext['testSquares'][0] }
  | { type: 'UPDATE_TEST_SQUARE'; id: string; updates: Partial<InspectionContext['testSquares'][0]> }
  | { type: 'REVIEW_COMPLETE'; notes?: string }
  | { type: 'REPORT_GENERATED' }
  | { type: 'BACK' }
  | { type: 'SAVE_AND_EXIT' }

export const inspectionMachine = createMachine({
  types: {} as {
    context: InspectionContext
    events: InspectionEvent
    input: { claimId?: string }
  },
  id: 'inspection',
  initial: 'gearCheck',
  context: ({ input }) => ({
    claimId: input.claimId,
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
  }),
  states: {
    gearCheck: {
      on: {
        GEAR_CHECK_COMPLETE: {
          target: 'elevations',
          guard: ({ context, event }) => {
            console.log('Guard evaluating event:', event)
            console.log('Event gear:', event.gear)
            return event.gear && 
                   typeof event.gear === 'object' &&
                   event.gear.chalk && 
                   event.gear.tapeMeasure && 
                   event.gear.ladder
          },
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
          target: 'accessories',
          guard: ({ context }) => context.roofOverview.length >= 5, // Minimum 6 photos for 360°
          actions: assign({
            roofOverview: ({ context, event }) => [...context.roofOverview, event.photoId]
          })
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
        }
      },
      always: {
        target: 'testSquares',
        guard: ({ context }) => context.accessories.length > 0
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
        }
      },
      always: {
        target: 'review',
        guard: ({ context }) => {
          // Check if all slopes have at least one test square
          const slopesWithSquares = new Set(context.testSquares.map(ts => ts.slopeId))
          return context.slopes.length > 0 &&
                 context.slopes.every(slope => slopesWithSquares.has(slope.id))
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
