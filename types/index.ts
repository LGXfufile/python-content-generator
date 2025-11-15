export interface Article {
  id?: string
  title: string
  description: string
  content: string
  keyword: string
  tags: string[]
  difficulty: '初级' | '中级' | '高级'
  seoScore: number
  readability: number
  wordCount: number
  generatedAt: string
  updatedAt?: string
  status: 'draft' | 'published' | 'archived'
  slug?: string
  metaDescription?: string
  structuredData?: any
  quality?: {
    seoScore: number
    readabilityScore: number
    contentQuality: number
    technicalAccuracy: number
    recommendations: string[]
  }
}

export interface GenerationRequest {
  keywords: string[]
  options?: {
    articleType?: 'tutorial' | 'practical' | 'comparison'
    targetAudience?: 'beginner' | 'intermediate' | 'advanced'
    wordCountRange?: [number, number]
    includeCode?: boolean
    seoOptimization?: boolean
  }
}

export interface GenerationResponse {
  success: boolean
  articles: Article[]
  errors: Array<{ keyword: string; error: string }>
  summary: {
    total: number
    success: number
    failed: number
    averageSeoScore?: number
    averageWordCount?: number
  }
}

export interface SEOAnalysis {
  titleScore: number
  descriptionScore: number
  keywordDensity: number
  contentStructure: number
  readability: number
  overallScore: number
  recommendations: string[]
}

export interface ContentTemplate {
  id: string
  name: string
  description: string
  prompt: string
  targetAudience: string
  estimatedLength: [number, number]
  difficulty: string
}