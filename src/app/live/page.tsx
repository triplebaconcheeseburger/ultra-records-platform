// app/live/page.tsx
import { LiveStream } from '@/components/live/LiveStream'
import { LiveSchedule } from '@/components/live/LiveSchedule'
import { LiveTracks } from '@/components/live/LiveTracks'

export default function LivePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Stream */}
        <div className="lg:col-span-2">
          <LiveStream />
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          <LiveTracks />
          <LiveSchedule />
        </div>
      </div>
    </div>
  )
}
