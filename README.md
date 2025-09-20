# Inspection Pro

A mobile-first Progressive Web App (PWA) for hail damage exterior inspections used by insurance claims adjusters. Built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Mobile-First Design**: Optimized for one-handed use on mobile devices
- **Progressive Web App**: Installable, works offline, background sync
- **Guided Inspection Flow**: Step-by-step wizard with XState state machine
- **Photo Capture**: Camera integration with EXIF data preservation
- **PDF Reports**: Automated report generation with @react-pdf/renderer
- **Real-time Sync**: Supabase integration for data persistence
- **Offline Support**: Works without internet connection, syncs when online

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI components
- **State Management**: Zustand (client state), XState (inspection flow)
- **Backend**: Supabase (Auth, Postgres, Storage)
- **Database**: PostgreSQL with Prisma ORM
- **File Uploads**: UploadThing (progressive, resumable uploads)
- **PDF Generation**: @react-pdf/renderer
- **Validation**: Zod schemas with react-hook-form
- **PWA**: Custom service worker, manifest.json

## Prerequisites

- Node.js 18+ and npm
- Supabase account
- UploadThing account (optional, for file uploads)

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd inspectionpro
npm install
```

### 2. Environment Variables

Copy the example environment file:

```bash
cp env.example .env.local
```

Update `.env.local` with your credentials:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/inspectionpro"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"

# UploadThing (optional)
UPLOADTHING_SECRET="your-uploadthing-secret"
NEXT_PUBLIC_UPLOADTHING_APP_ID="your-uploadthing-app-id"

# OpenAI (for future AI features)
OPENAI_API_KEY="your-openai-api-key"

# PWA
NEXT_PUBLIC_PWA_NAME="Inspection Pro"
NEXT_PUBLIC_PWA_SHORT_NAME="InspectionPro"
NEXT_PUBLIC_PWA_DESCRIPTION="Professional hail damage inspection app"
```

### 3. Supabase Setup

1. Create a new Supabase project
2. Go to Settings > API to get your URL and keys
3. Enable Row Level Security (RLS) on all tables
4. Create the following storage buckets:
   - `photos` (for inspection photos)
   - `reports` (for generated PDF reports)

### 4. Database Setup

Generate and run Prisma migrations:

```bash
npx prisma generate
npx prisma db push
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to set all required environment variables in your deployment platform:

- `DATABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `UPLOADTHING_SECRET` (optional)
- `NEXT_PUBLIC_UPLOADTHING_APP_ID` (optional)
- `OPENAI_API_KEY`

## Usage

### Creating an Account

1. Visit the sign-up page
2. Enter your organization name, email, and password
3. Verify your email address
4. Sign in to access the dashboard

### Creating a Claim

1. Click "New Claim" on the dashboard
2. Fill in the policy holder information
3. Click "Create Claim & Start Inspection"

### Conducting an Inspection

The inspection follows a guided 9-step process:

1. **Gear Check**: Confirm you have chalk, tape measure, and ladder
2. **Elevations**: Capture 4 exterior photos (Front, Right, Back, Left)
3. **Roof Edge**: Document underlayment type and drip edge condition
4. **Gutter**: Measure dimensions with tape measure visible
5. **Ridge Shingle**: Photograph the top ridge
6. **360° Overview**: Take complete roof circle photos
7. **Accessories**: Document and count roof accessories
8. **Test Squares**: Create 10'x10' test squares on each slope
9. **Review**: Generate final PDF report

### Offline Usage

The app works offline and will:
- Cache photos locally
- Queue uploads for when connection is restored
- Sync data automatically when back online

## Database Schema

The app uses the following main entities:

- **Organizations**: Company/agency information
- **Users**: Adjusters and admins
- **Claims**: Individual inspection claims
- **Photos**: Captured images with metadata
- **ElevationSet**: 4 exterior elevation photos
- **RoofEdge**: Underlayment and drip edge data
- **GutterMeasure**: Gutter dimensions
- **RoofAccessory**: Vents, caps, jacks, etc.
- **RoofSlope**: Roof slope information
- **TestSquare**: Hail impact test results
- **Report**: Generated PDF reports

## API Routes

- `GET /api/claims` - List claims for adjuster
- `POST /api/claims` - Create new claim
- `GET /api/claims/[id]` - Get claim details
- `PATCH /api/claims/[id]` - Update claim
- `POST /api/reports/[claimId]/generate` - Generate PDF report

## PWA Features

- **Installable**: Add to home screen on mobile devices
- **Offline Support**: Works without internet connection
- **Background Sync**: Uploads photos when connection restored
- **Camera Access**: Direct camera integration for photo capture
- **Responsive Design**: Optimized for mobile and desktop

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue on GitHub or contact the development team.

## Roadmap

- [ ] AI-powered damage assessment
- [ ] Advanced photo analysis
- [ ] Integration with insurance systems
- [ ] Multi-language support
- [ ] Advanced reporting features
- [ ] Team collaboration tools