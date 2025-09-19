// app/api/mixes/submit/route.ts
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const submitMixSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  soundcloud_url: z.string().url().optional(),
  youtube_url: z.string().url().optional(),
  spotify_url: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
  artwork_url: z.string().url().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = submitMixSchema.parse(body)

    const supabase = createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Generate slug from title
    const slug = validatedData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Create mix submission
    const { data, error } = await supabase
      .from('mixes')
      .insert({
        slug,
        title: validatedData.title,
        description: validatedData.description,
        tags: validatedData.tags || [],
        artwork_url: validatedData.artwork_url,
        soundcloud_id: extractSoundCloudId(validatedData.soundcloud_url),
        youtube_video_id: extractYouTubeId(validatedData.youtube_url),
        spotify_uri: extractSpotifyUri(validatedData.spotify_url),
        submitted_by: user.id,
        status: 'pending'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ mix: data }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation failed', 
        details: error.errors 
      }, { status: 400 })
    }

    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 })
  }
}

// Helper functions for extracting IDs from URLs
function extractSoundCloudId(url?: string): string | null {
  if (!url) return null
  // Basic extraction - you'd want more robust parsing
  const match = url.match(/soundcloud\.com\/[\w-]+\/[\w-]+/)
  return match ? match[0] : null
}

function extractYouTubeId(url?: string): string | null {
  if (!url) return null
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

function extractSpotifyUri(url?: string): string | null {
  if (!url) return null
  const match = url.match(/spotify\.com\/(track|album|playlist)\/([^?]+)/)
  return match ? `spotify:${match[1]}:${match[2]}` : null
}