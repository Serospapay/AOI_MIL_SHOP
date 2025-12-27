import { NextResponse } from 'next/server'
import connectDB from '@/lib/db/mongoose'

export async function GET() {
  try {
    await connectDB()
    return NextResponse.json(
      { 
        success: true, 
        message: 'MongoDB connection successful',
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('MongoDB connection error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'MongoDB connection failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

