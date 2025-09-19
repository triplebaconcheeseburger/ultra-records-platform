'use client'

import { createContext, useContext, useEffect, useReducer, ReactNode } from 'react'
import { PlayerManager } from '@/lib/player/player-manager'
import { SpotifyAdapter } from '@/lib/player/adapters/spotify'
import { AppleMusicAdapter } from '@/lib/player/adapters/apple'
import { YouTubeAdapter } from '@/lib/player/adapters/youtube'
import { SoundCloudAdapter } from '@/lib/player/adapters/soundcloud'
import type { PlaybackState, DSPTrack, DSPProvider } from '@/lib/player/types'

interface PlayerState {
  playerManager: PlayerManager | null
  playbackState: PlaybackState | null
  currentTrack: DSPTrack | null
  isLoading: boolean
  userPreferences: {
    preferredDSP?: DSPProvider
  }
}

type PlayerAction = 
  | { type: 'SET_PLAYER_MANAGER'; payload: PlayerManager }
  | { type: 'SET_PLAYBACK_STATE'; payload: PlaybackState }
  | { type: 'SET_CURRENT_TRACK'; payload: DSPTrack | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER_PREFERENCES'; payload: { preferredDSP?: DSPProvider } }

const initialState: PlayerState = {
  playerManager: null,
  playbackState: null,
  currentTrack: null,
  isLoading: false,
  userPreferences: {}
}

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'SET_PLAYER_MANAGER':
      return { ...state, playerManager: action.payload }
    case 'SET_PLAYBACK_STATE':
      return { ...state, playbackState: action.payload }
    case 'SET_CURRENT_TRACK':
      return { ...state, currentTrack: action.payload }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_USER_PREFERENCES':
      return { ...state, userPreferences: action.payload }
    default:
      return state
  }
}

const PlayerContext = createContext<{
  state: PlayerState
  dispatch: React.Dispatch<PlayerAction>
  playTrack: (track: DSPTrack) => Promise<void>
  pauseTrack: () => Promise<void>
  seekTo: (position: number) => Promise<void>
  setVolume: (volume: number) => Promise<void>
} | null>(null)

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialState)

  useEffect(() => {
    // Initialize player manager
    const manager = new PlayerManager(state.userPreferences)
    
    // Register adapters (these would be initialized with user tokens)
    // For now, we'll register them but they won't be functional without tokens
    
    // Set up state change listener
    manager.onStateChange((playbackState) => {
      dispatch({ type: 'SET_PLAYBACK_STATE', payload: playbackState })
    })

    dispatch({ type: 'SET_PLAYER_MANAGER', payload: manager })

    return () => {
      manager.destroy()
    }
  }, [state.userPreferences])

  const playTrack = async (track: DSPTrack) => {
    if (currentError || upcomingError) {
    return NextResponse.json({ 
      error: currentError?.message || upcomingError?.message 
    }, { status: 500 })
  }

  return NextResponse.json({
    currentShows: currentShows || [],
    upcomingShows: upcomingShows || []
  })
}
