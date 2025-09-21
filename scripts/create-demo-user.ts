import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Load environment variables
config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function createDemoUser() {
  console.log('🔐 Creating demo user in Supabase Auth...')
  
  try {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: 'demo@inspectionpro.com',
      password: 'demo123',
      email_confirm: true
    })

    if (error) {
      console.error('❌ Error creating demo user:', error.message)
    } else {
      console.log('✅ Demo user created successfully!')
      console.log('Email: demo@inspectionpro.com')
      console.log('Password: demo123')
    }
  } catch (err) {
    console.error('❌ Unexpected error:', err)
  }
}

createDemoUser()
