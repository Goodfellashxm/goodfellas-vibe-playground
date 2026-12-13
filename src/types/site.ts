export type AccentTheme = 'sky' | 'coral' | 'emerald' | 'violet' | 'amber'

export type BlogCategory = '技术心得' | '游戏娱乐' | '效率工具' | '游记见闻' | '个人生活' | '心情随笔'

export interface BlogVideoMedia {
  title: string
  duration: string
  mp4Url: string
  posterUrl?: string
  summary: string
  chapters: {
    time: string
    label: string
  }[]
}

export interface BlogScreenshot {
  src: string
  title: string
  badge?: string
  caption: string
}

export interface BlogInlineImage {
  src: string
  caption?: string
}

export interface BlogSectionBlock {
  heading: string
  paragraphs: string[]
  bullets?: string[]
  quote?: string
  codeSnippet?: string
  /** 随笔/游记段落内插图 */
  images?: BlogInlineImage[]
  /** 段落内嵌短视频 */
  videoUrl?: string
}

export interface BlogNotice {
  title: string
  content: string
}

export interface BlogPost {
  id: string
  /** 档案编号，如 TECH-01 / MOOD-01 */
  code: string
  title: string
  subtitle?: string
  summary: string
  category: BlogCategory
  /** 二级专题徽标，如 EMC / 电路仿真、娱乐 / 工具 */
  seriesBadge?: string
  /** 平台/技术栈简标 */
  platformBadge?: string
  /** 标志性无厘头但应景的一句话批注 */
  memeTag?: string
  date: string
  readTime: string
  location?: string
  mood?: string
  tags: string[]
  accent: AccentTheme
  /** 卡片与文章顶部高清封面图 */
  coverImage?: string
  /** 内嵌演示视频与可跳转章节 */
  video?: BlogVideoMedia
  /** 实机截图/相册图文画廊（支持点击全屏放大） */
  screenshots?: BlogScreenshot[]
  sections: BlogSectionBlock[]
  /** 规范合规与商标归属声明 */
  notice?: BlogNotice
}

export interface AboutLinkItem {
  label: string
  url: string
  note?: string
}

export interface AboutMediaItem {
  src: string
  caption?: string
}

export interface AboutProfile {
  title: string
  subtitle: string
  avatarUrl: string
  bioParagraphs: string[]
  tags: string[]
  photos: AboutMediaItem[]
  videoUrl: string
  videoTitle: string
  links: AboutLinkItem[]
  updatedAt?: string
}

export interface ReactionPreset {
  id: string
  emoji: string
  label: string
  initialCount: number
}

export interface SiteConfig {
  siteName: string
  siteSubTitle: string
  authorName: string
  githubUsername: string
  githubProfileUrl: string
  tagline: string
  /** 网站标题下方的无厘头应景副标题 */
  heroSubtitles: string[]
}
