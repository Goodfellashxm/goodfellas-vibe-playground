import { useEffect, useMemo, useRef, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { BlogSection } from './components/BlogSection'
import { AboutSection } from './components/AboutSection'
import { OwnerStatsModal } from './components/OwnerStatsModal'
import { Footer } from './components/Footer'
import { blogPosts as builtInBlogPosts } from './data/blogPosts'
import { recordSilentVisit } from './lib/analytics'
import {
  fetchCmsContent,
  loadCachedCmsContent,
  mergeBlogPosts,
  saveCachedCmsContent,
  type CmsContentPayload,
} from './lib/cms'
import type { AboutProfile, BlogCategory, BlogPost } from './types/site'

type HashRoute =
  | { view: 'home' }
  | { view: 'about' }
  | { view: 'post'; postId: string }

function parseHashRoute(): HashRoute {
  const raw = window.location.hash.replace(/^#\/?/, '')
  if (raw === 'about') {
    return { view: 'about' }
  }
  if (raw.startsWith('blog/')) {
    const id = decodeURIComponent(raw.slice(5))
    if (id) return { view: 'post', postId: id }
  }
  return { view: 'home' }
}

function hasOwnerQueryParam(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)
    return params.get('owner') === '1'
  } catch {
    return false
  }
}

export function App() {
  const [activeCategory, setActiveCategory] = useState<'all' | BlogCategory>('all')
  const [route, setRoute] = useState<HashRoute>(() => parseHashRoute())
  const [ownerModalOpen, setOwnerModalOpen] = useState<boolean>(() => hasOwnerQueryParam())
  const [cmsState, setCmsState] = useState<CmsContentPayload>(() => loadCachedCmsContent())
  const lastTrackedKeyRef = useRef<string | null>(null)

  const selectedPostId = route.view === 'post' ? route.postId : null
  const inAbout = route.view === 'about'

  const builtInIds = useMemo(() => new Set(builtInBlogPosts.map((p) => p.id)), [])
  const cmsPostIds = useMemo(() => new Set(cmsState.posts.map((p) => p.id)), [cmsState.posts])

  // 前台访客可见的已合并文章列表（隐藏文章已过滤）
  const publicPosts = useMemo(
    () => mergeBlogPosts(builtInBlogPosts, cmsState.posts, cmsState.hiddenIds, false),
    [cmsState.posts, cmsState.hiddenIds],
  )

  // 站长后台可见的全部文章列表（含已隐藏）
  const allAdminPosts = useMemo(
    () => mergeBlogPosts(builtInBlogPosts, cmsState.posts, cmsState.hiddenIds, true),
    [cmsState.posts, cmsState.hiddenIds],
  )

  // 默认开启原子朋克战地示波终端深色模式（同时支持一键切换 1950s 档案手册浅色模式）
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('goodfellas_atompunk_theme')
      if (saved === 'light') return false
      if (saved === 'dark') return true
    } catch {
      // ignore
    }
    return true
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('goodfellas_atompunk_theme', isDark ? 'dark' : 'light')
    } catch {
      // ignore
    }
  }, [isDark])

  // 启动时拉取云端文章与「关于站长」内容
  useEffect(() => {
    let alive = true
    fetchCmsContent().then((data) => {
      if (alive) setCmsState(data)
    })
    return () => {
      alive = false
    }
  }, [])

  // 静默记录全站/单篇博文访问（仅后端留存，不对普通访客展示任何数字）
  useEffect(() => {
    const trackKey =
      route.view === 'post' ? `post:${route.postId}` : route.view === 'about' ? 'about' : 'home'
    if (lastTrackedKeyRef.current === trackKey) return
    lastTrackedKeyRef.current = trackKey
    recordSilentVisit(route.view === 'post' ? route.postId : null)
  }, [route])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigateHash = (hash: string, nextRoute: HashRoute) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash
    }
    setRoute(nextRoute)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectPost = (postId: string | null) => {
    if (postId) {
      navigateHash(`#/blog/${encodeURIComponent(postId)}`, { view: 'post', postId })
    } else {
      navigateHash('#/', { view: 'home' })
    }
  }

  const handleOpenAbout = () => {
    navigateHash('#/about', { view: 'about' })
  }

  const handleQuickCategory = (cat: 'all' | BlogCategory) => {
    setActiveCategory(cat)
    if (route.view !== 'home') {
      navigateHash('#/', { view: 'home' })
    }
    window.setTimeout(() => {
      const el = document.getElementById('blog')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 30)
  }

  const handleCmsPostsUpdated = (next: {
    posts: BlogPost[]
    hiddenIds: string[]
    updatedAt: string
  }) => {
    setCmsState((prev) => {
      const merged: CmsContentPayload = {
        ...prev,
        posts: next.posts,
        hiddenIds: next.hiddenIds,
        updatedAt: next.updatedAt,
      }
      saveCachedCmsContent(merged)
      return merged
    })
  }

  const handleAboutUpdated = (nextAbout: AboutProfile) => {
    setCmsState((prev) => {
      const merged: CmsContentPayload = {
        ...prev,
        about: nextAbout,
      }
      saveCachedCmsContent(merged)
      return merged
    })
  }

  return (
    <div className="bg-lab-subtle min-h-screen text-[#20261d] dark:text-[#dce4d6]">
      <Navbar
        activeCategory={activeCategory}
        inArticle={Boolean(selectedPostId)}
        inAbout={inAbout}
        onGoHome={() => {
          setActiveCategory('all')
          handleSelectPost(null)
        }}
        onSelectCategory={handleQuickCategory}
        onOpenAbout={handleOpenAbout}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main>
        {route.view === 'home' && (
          <Hero
            posts={publicPosts}
            onQuickCategory={handleQuickCategory}
            onOpenAbout={handleOpenAbout}
            onOpenOwnerStats={() => setOwnerModalOpen(true)}
          />
        )}

        {inAbout ? (
          <AboutSection about={cmsState.about} onBackHome={() => handleSelectPost(null)} />
        ) : (
          <BlogSection
            posts={publicPosts}
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            selectedPostId={selectedPostId}
            onSelectPost={handleSelectPost}
          />
        )}
      </main>

      <Footer />

      <OwnerStatsModal
        open={ownerModalOpen}
        onClose={() => setOwnerModalOpen(false)}
        builtInIds={builtInIds}
        cmsPostIds={cmsPostIds}
        hiddenIds={cmsState.hiddenIds}
        allPosts={allAdminPosts}
        about={cmsState.about}
        onCmsPostsUpdated={handleCmsPostsUpdated}
        onAboutUpdated={handleAboutUpdated}
        onJumpToPost={(pid) => handleSelectPost(pid)}
        onViewAbout={handleOpenAbout}
      />
    </div>
  )
}

export default App
