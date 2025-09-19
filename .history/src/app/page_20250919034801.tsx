import { HomepageHero } from '@/components/home/HomepageHero'
import { LatestEpisodes } from '@/components/home/LatestEpisodes'
import { LiveSchedule } from '@/components/home/LiveSchedule'
import { FeaturedMixes } from '@/components/home/FeaturedMixes'
import { EditorialSection } from '@/components/home/EditorialSection'

export default function HomePage() {
  return (
    <div className="space-y-16 pb-16">
      <HomepageHero />
      <LatestEpisodes />
      <LiveSchedule />
      <FeaturedMixes />
      <EditorialSection />
    </div>
  )
}