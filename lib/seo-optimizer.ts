// SEO优化工具类
export class SEOOptimizer {
  
  // 生成SEO友好的标题
  static optimizeTitle(keyword: string, originalTitle: string): string {
    const templates = [
      `${keyword}完整指南：从入门到精通`,
      `Python ${keyword}教程：详细解析与实战案例`,
      `${keyword}最佳实践：专业开发者的经验分享`,
      `掌握${keyword}：实用技巧和注意事项`,
      `${keyword}深度解析：原理、应用与优化`
    ]
    
    // 如果原标题已经很好，就使用原标题
    if (originalTitle.includes(keyword) && originalTitle.length > 10) {
      return originalTitle
    }
    
    // 随机选择一个模板
    return templates[Math.floor(Math.random() * templates.length)]
  }

  // 生成meta描述
  static generateMetaDescription(keyword: string, content: string): string {
    const sentences = content.split(/[。！？]/).slice(0, 3)
    let description = sentences.join('。').substring(0, 150)
    
    if (!description.includes(keyword)) {
      description = `关于${keyword}的详细教程。${description}`
    }
    
    return description + '...'
  }

  // 提取和优化关键词
  static extractKeywords(content: string, mainKeyword: string): string[] {
    const keywords = [mainKeyword]
    
    // Python相关的通用关键词
    const pythonKeywords = [
      'python', 'Python', '编程', '开发', '代码', '函数', '模块', 
      '库', '框架', '教程', '学习', '入门', '实战', '项目'
    ]
    
    // 从内容中提取关键词
    const words = content.match(/[\u4e00-\u9fa5a-zA-Z]+/g) || []
    const wordFreq: { [key: string]: number } = {}
    
    words.forEach(word => {
      if (word.length > 2) {
        wordFreq[word] = (wordFreq[word] || 0) + 1
      }
    })
    
    // 添加高频词汇
    Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .forEach(([word]) => {
        if (!keywords.includes(word)) {
          keywords.push(word)
        }
      })
    
    // 添加Python通用关键词
    pythonKeywords.forEach(keyword => {
      if (content.includes(keyword) && !keywords.includes(keyword)) {
        keywords.push(keyword)
      }
    })
    
    return keywords.slice(0, 15)
  }

  // 生成结构化数据
  static generateStructuredData(article: any) {
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": article.title,
      "description": article.description,
      "author": {
        "@type": "Person",
        "name": "Python技术团队"
      },
      "datePublished": article.generatedAt,
      "dateModified": article.generatedAt,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://yoursite.com/articles/${article.keyword}`
      },
      "publisher": {
        "@type": "Organization",
        "name": "Python学习网",
        "logo": {
          "@type": "ImageObject",
          "url": "https://yoursite.com/logo.png"
        }
      }
    }
  }

  // URL友好化
  static slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[\u4e00-\u9fa5]/g, match => {
        // 中文转拼音或保持原样
        return match
      })
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100)
  }

  // 内容SEO优化
  static optimizeContent(content: string, keyword: string): string {
    let optimizedContent = content

    // 确保关键词在内容开头出现
    if (!optimizedContent.substring(0, 200).toLowerCase().includes(keyword.toLowerCase())) {
      optimizedContent = `在学习${keyword}的过程中，\n\n${optimizedContent}`
    }

    // 添加内部链接占位符
    optimizedContent = optimizedContent.replace(
      /Python\s+(\w+)/g, 
      '[Python $1](/python-$1)'
    )

    // 优化标题结构
    if (!optimizedContent.includes('##')) {
      const paragraphs = optimizedContent.split('\n\n')
      const structuredContent = []
      
      structuredContent.push(`# ${keyword}详解\n`)
      structuredContent.push(`## 简介\n${paragraphs[0] || ''}\n`)
      
      if (paragraphs.length > 1) {
        structuredContent.push(`## 基础概念\n${paragraphs[1] || ''}\n`)
      }
      
      if (paragraphs.length > 2) {
        structuredContent.push(`## 实战应用\n${paragraphs.slice(2).join('\n\n')}\n`)
      }
      
      structuredContent.push(`## 总结\n通过本文的学习，我们深入了解了${keyword}的核心概念和实际应用。`)
      
      optimizedContent = structuredContent.join('\n')
    }

    return optimizedContent
  }
}

// 文章质量评估
export class ContentQualityAnalyzer {
  
  static analyzeArticle(article: any) {
    const analysis = {
      seoScore: 0,
      readabilityScore: 0,
      contentQuality: 0,
      technicalAccuracy: 0,
      recommendations: [] as string[]
    }

    // SEO评分
    analysis.seoScore = this.calculateSEOScore(article)
    
    // 可读性评分
    analysis.readabilityScore = this.calculateReadabilityScore(article.content)
    
    // 内容质量评分
    analysis.contentQuality = this.calculateContentQuality(article)
    
    // 技术准确性评分
    analysis.technicalAccuracy = this.calculateTechnicalAccuracy(article.content)
    
    // 生成建议
    analysis.recommendations = this.generateRecommendations(article, analysis)
    
    return analysis
  }

  private static calculateSEOScore(article: any): number {
    let score = 0
    
    // 标题优化 (25分)
    if (article.title.includes(article.keyword)) score += 15
    if (article.title.length >= 10 && article.title.length <= 60) score += 10
    
    // 描述优化 (25分)
    if (article.description && article.description.includes(article.keyword)) score += 15
    if (article.description && article.description.length >= 120 && article.description.length <= 160) score += 10
    
    // 内容优化 (25分)
    const keywordDensity = (article.content.match(new RegExp(article.keyword, 'gi')) || []).length / article.content.length * 100
    if (keywordDensity >= 1 && keywordDensity <= 3) score += 15
    if (article.content.includes('##') || article.content.includes('#')) score += 10
    
    // 长度优化 (25分)
    if (article.wordCount >= 1500 && article.wordCount <= 4000) score += 25
    
    return Math.min(100, score)
  }

  private static calculateReadabilityScore(content: string): number {
    const sentences = content.split(/[。！？\.\!\?]/).filter(s => s.trim().length > 0)
    const words = content.match(/[\u4e00-\u9fa5\w]+/g) || []
    
    const avgWordsPerSentence = words.length / sentences.length
    const avgCharsPerWord = content.length / words.length
    
    let score = 100
    
    // 句子长度影响
    if (avgWordsPerSentence > 25) score -= 20
    if (avgWordsPerSentence > 35) score -= 20
    
    // 词汇复杂度影响
    if (avgCharsPerWord > 6) score -= 15
    
    // 代码块加分
    if (content.includes('```')) score += 10
    
    return Math.max(0, score)
  }

  private static calculateContentQuality(article: any): number {
    let score = 0
    const content = article.content
    
    // 结构完整性 (30分)
    if (content.includes('#') || content.includes('##')) score += 15
    if (content.includes('```') || content.includes('`')) score += 15
    
    // 内容深度 (40分)
    if (content.length > 2000) score += 20
    if (content.includes('实例') || content.includes('示例') || content.includes('例子')) score += 10
    if (content.includes('注意') || content.includes('提示') || content.includes('技巧')) score += 10
    
    // 实用性 (30分)
    if (content.includes('import') || content.includes('def') || content.includes('class')) score += 20
    if (content.includes('运行') || content.includes('执行') || content.includes('结果')) score += 10
    
    return Math.min(100, score)
  }

  private static calculateTechnicalAccuracy(content: string): number {
    let score = 80 // 基础分
    
    // 检查是否有常见错误
    const commonErrors = [
      'print语句', // Python 3中应该是print()函数
      'raw_input', // Python 3中应该是input
      'xrange', // Python 3中应该是range
    ]
    
    commonErrors.forEach(error => {
      if (content.includes(error)) score -= 20
    })
    
    // 检查是否有最佳实践
    const bestPractices = [
      'if __name__ == "__main__"',
      'try:',
      'except:',
      'with open',
    ]
    
    bestPractices.forEach(practice => {
      if (content.includes(practice)) score += 5
    })
    
    return Math.max(0, Math.min(100, score))
  }

  private static generateRecommendations(article: any, analysis: any): string[] {
    const recommendations = []
    
    if (analysis.seoScore < 80) {
      recommendations.push('优化SEO：确保关键词在标题和描述中出现，控制关键词密度在1-3%')
    }
    
    if (analysis.readabilityScore < 70) {
      recommendations.push('提高可读性：缩短句子长度，使用简单词汇，添加段落分隔')
    }
    
    if (analysis.contentQuality < 70) {
      recommendations.push('增强内容质量：添加更多实例代码，包含实用技巧和注意事项')
    }
    
    if (analysis.technicalAccuracy < 80) {
      recommendations.push('提高技术准确性：检查Python版本兼容性，添加异常处理')
    }
    
    if (article.wordCount < 1500) {
      recommendations.push('增加内容长度：扩展实例说明，添加更多应用场景')
    }
    
    return recommendations
  }
}