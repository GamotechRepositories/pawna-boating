import lakeVideo from '../assets/LakeV.mp4'
import poolVideo from '../assets/PoolV.mp4'
import newPoolVideo from '../assets/newPool.mp4'
import playVideo from '../assets/PlayV.mp4'
import funVideo from '../assets/FunV.mp4'
import mixVideo from '../assets/MixV.mp4'
import promotionalVideo from '../assets/promotional.mp4'
import heroBoatingVideo from '../assets/editorial/hero-pawna-boating.mp4'

import boatingPoster from '../assets/editorial/pawna-boating-sunset.webp'
import riverViewPoster from '../assets/editorial/pawna-river-view.webp'
import riverRidePoster from '../assets/editorial/pawna-river-ride.webp'
import poolPoster from '../assets/editorial/pawna-pool.webp'
import bonfirePoster from '../assets/editorial/pawna-bonfire.webp'
import musicPoster from '../assets/editorial/pawna-music-evening.webp'
import groupPoster from '../assets/editorial/pawna-group-evening.webp'
import friendsPoster from '../assets/editorial/pawna-friends-camp.webp'
import campSunsetPoster from '../assets/home.webp'

export const experienceCategories = [
  { id: 'All', label: 'All Experiences' },
  { id: 'Water', label: 'Water Adventures' },
  { id: 'Games', label: 'Games & Activities' },
  { id: 'Family', label: 'Family Experiences' },
]

export function categoryDisplayLabel(category) {
  return experienceCategories.find(item => item.id === category)?.label || `${category} Experience`
}

export function formatVideoDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return ''
  const total = Math.round(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function slugify(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function resolveMediaForActivity(activity, apiVideosById) {
  const name = String(activity.name || '').toLowerCase()
  const api = id => apiVideosById.get(id)

  if (name === 'boating') {
    const v = api('pawna-lake')
    return {
      videoSrc: v?.src || lakeVideo,
      featuredVideoSrc: heroBoatingVideo,
      poster: v?.poster || boatingPoster,
      fallbackDuration: 27,
    }
  }
  if (name === 'fishing') {
    const v = api('pawna-lake')
    return {
      videoSrc: v?.src || lakeVideo,
      poster: v?.poster || riverViewPoster,
      fallbackDuration: 27,
    }
  }
  if (name === 'swimming pool') {
    const v = api('pawna-new-pool')
    return {
      videoSrc: v?.src || newPoolVideo,
      poster: v?.poster || poolPoster,
      fallbackDuration: 12,
    }
  }
  if (name === 'kids pool') {
    const v = api('pawna-pool')
    return {
      videoSrc: v?.src || poolVideo,
      poster: v?.poster || poolPoster,
      fallbackDuration: 52,
    }
  }
  if (name === 'bonfire') {
    const v = api('pawna-getaway')
    return {
      videoSrc: v?.src || mixVideo,
      poster: bonfirePoster,
      fallbackDuration: 38,
    }
  }
  if (name.includes('music')) {
    const v = api('pawna-promotional')
    return {
      videoSrc: v?.src || promotionalVideo,
      poster: v?.poster || musicPoster,
      fallbackDuration: 48,
    }
  }
  if (name.includes('kids play')) {
    const v = api('pawna-fun')
    return {
      videoSrc: v?.src || funVideo,
      poster: friendsPoster,
      fallbackDuration: 18,
    }
  }
  if (activity.category === 'Games') {
    const v = api('pawna-play')
    const indoor = ['carrom', 'chess', 'darts', 'table tennis'].includes(name)
    return {
      videoSrc: v?.src || playVideo,
      poster: v?.poster || (indoor ? groupPoster : friendsPoster),
      fallbackDuration: 15,
    }
  }
  if (activity.category === 'Water') {
    const v = api('pawna-lake')
    return {
      videoSrc: v?.src || lakeVideo,
      poster: v?.poster || riverRidePoster,
      fallbackDuration: 27,
    }
  }
  const v = api('pawna-fun')
  return {
    videoSrc: v?.src || funVideo,
    poster: v?.poster || campSunsetPoster,
    fallbackDuration: 18,
  }
}

export function buildExperienceCatalog(activities, apiVideos = []) {
  const apiVideosById = new Map(apiVideos.filter(Boolean).map(video => [video.id, video]))
  return activities.map(activity => {
    const media = resolveMediaForActivity(activity, apiVideosById)
    return {
      ...activity,
      id: slugify(activity.name),
      categoryLabel: categoryDisplayLabel(activity.category),
      ...media,
    }
  })
}
