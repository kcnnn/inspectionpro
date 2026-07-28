'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestPage() {
  const [testResults, setTestResults] = useState<Record<string, boolean>>({})

  const runTests = async () => {
    const results: Record<string, boolean> = {}

    // Test 1: Environment variables
    results.env = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

    // Test 2: Local storage
    try {
      localStorage.setItem('test', 'value')
      results.localStorage = localStorage.getItem('test') === 'value'
      localStorage.removeItem('test')
    } catch {
      results.localStorage = false
    }

    // Test 3: Camera access (if available)
    try {
      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
        results.camera = true
      } else {
        results.camera = false
      }
    } catch {
      results.camera = false
    }

    // Test 4: Service Worker
    results.serviceWorker = 'serviceWorker' in navigator

    // Test 5: PWA installability
    results.pwa = window.matchMedia('(display-mode: standalone)').matches || 
                  (window.navigator as any).standalone === true

    setTestResults(results)
  }

  const getStatusColor = (status: boolean) => {
    return status ? 'text-green-600' : 'text-red-600'
  }

  const getStatusIcon = (status: boolean) => {
    return status ? '✅' : '❌'
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Inspection Pro - System Test</CardTitle>
            <CardDescription>
              Run tests to verify the application is working correctly
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button onClick={runTests} className="w-full">
              Run Tests
            </Button>

            {Object.keys(testResults).length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Test Results</h3>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Environment Variables</span>
                    <span className={getStatusColor(testResults.env)}>
                      {getStatusIcon(testResults.env)} {testResults.env ? 'Pass' : 'Fail'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Local Storage</span>
                    <span className={getStatusColor(testResults.localStorage)}>
                      {getStatusIcon(testResults.localStorage)} {testResults.localStorage ? 'Pass' : 'Fail'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Camera Access</span>
                    <span className={getStatusColor(testResults.camera)}>
                      {getStatusIcon(testResults.camera)} {testResults.camera ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Service Worker</span>
                    <span className={getStatusColor(testResults.serviceWorker)}>
                      {getStatusIcon(testResults.serviceWorker)} {testResults.serviceWorker ? 'Supported' : 'Not Supported'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>PWA Mode</span>
                    <span className={getStatusColor(testResults.pwa)}>
                      {getStatusIcon(testResults.pwa)} {testResults.pwa ? 'Installed' : 'Browser Mode'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
                  <h4 className="font-medium text-blue-900 mb-2">Next Steps</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Set up Supabase project and add environment variables</li>
                    <li>• Run database migrations: <code>npm run db:push</code></li>
                    <li>• Seed the database: <code>npm run db:seed</code></li>
                    <li>• Test the inspection flow</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
