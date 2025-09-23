// pages/api/surveys.ts (for Pages Router) or app/api/surveys/route.ts (for App Router)

import { NextResponse } from 'next/server';
import { getSurveys } from './getSurveyName'; // Import the server-side function

export default async function GET() {
  try {
    const surveys = await getSurveys();
    //console.log('API Route - Fetched surveys:', surveys);
    return NextResponse.json(surveys);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch surveys' }, { status: 500 });
  }
}