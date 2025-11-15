import { NextRequest, NextResponse } from 'next/server'

// DeepSeek API配置
const DEEPSEEK_API_KEY = 'sk-71cc3aad8fad44c8970dd549933d3573'
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'

// 文章生成模板
const ARTICLE_PROMPTS = {
  tutorial: `你是一个专业的Python技术博客作者。请基于关键词"{{keyword}}"写一篇高质量的Python教程文章。

要求：
1. 文章标题要包含关键词，吸引人点击
2. 内容结构清晰：简介 -> 基础概念 -> 实例代码 -> 最佳实践 -> 总结
3. 包含可运行的Python代码示例
4. 字数控制在1500-2500字
5. 语言通俗易懂，适合初学者
6. 包含实用的技巧和注意事项

请返回JSON格式：
{
  "title": "文章标题",
  "description": "文章简介（150字以内）",
  "content": "文章正文内容",
  "tags": ["相关标签"],
  "difficulty": "初级|中级|高级"
}`,

  practical: `你是一个经验丰富的Python开发者。请基于关键词"{{keyword}}"写一篇实战型的Python技术文章。

要求：
1. 标题突出实战性和解决问题的能力
2. 内容包含：问题背景 -> 解决方案 -> 完整代码 -> 运行结果 -> 优化建议
3. 代码要完整可运行，并有详细注释
4. 分享实际开发中的经验和踩坑
5. 字数1800-3000字
6. 面向有一定基础的开发者

返回JSON格式同上。`,

  comparison: `你是Python技术专家。请基于关键词"{{keyword}}"写一篇技术对比分析文章。

要求：
1. 深入对比不同方法/工具/库的优缺点
2. 结构：引言 -> 方案对比 -> 性能测试 -> 使用场景 -> 推荐建议
3. 包含性能测试代码和结果分析
4. 客观公正，基于实际使用经验
5. 字数2000-3500字
6. 面向中高级开发者

返回JSON格式同上。`
}

// SEO优化函数
function calculateSEO(title: string, content: string, keyword: string) {
  let score = 0
  
  // 标题包含关键词 +20分
  if (title.toLowerCase().includes(keyword.toLowerCase())) {
    score += 20
  }
  
  // 内容长度适中 +20分
  const wordCount = content.length
  if (wordCount >= 1500 && wordCount <= 4000) {
    score += 20
  }
  
  // 关键词密度 +20分
  const keywordCount = (content.toLowerCase().match(new RegExp(keyword.toLowerCase(), 'g')) || []).length
  const density = (keywordCount / content.length) * 100
  if (density >= 1 && density <= 3) {
    score += 20
  }
  
  // 结构化内容 +20分
  const hasHeaders = content.includes('#') || content.includes('##')
  const hasCode = content.includes('```') || content.includes('`')
  if (hasHeaders && hasCode) {
    score += 20
  }
  
  // 可读性 +20分
  const sentences = content.split(/[。！？]/).length
  const avgSentenceLength = content.length / sentences
  if (avgSentenceLength < 50) {
    score += 20
  }
  
  return Math.min(100, score)
}

// 可读性评分
function calculateReadability(content: string) {
  const sentences = content.split(/[。！？]/).length
  const words = content.length
  const avgWordsPerSentence = words / sentences
  
  // 基于平均句长评估可读性
  if (avgWordsPerSentence < 20) return 90
  if (avgWordsPerSentence < 30) return 80
  if (avgWordsPerSentence < 40) return 70
  if (avgWordsPerSentence < 50) return 60
  return 50
}

// 选择合适的提示模板
function getPromptTemplate(keyword: string): string {
  keyword = keyword.toLowerCase()
  
  if (keyword.includes('教程') || keyword.includes('入门') || keyword.includes('基础')) {
    return ARTICLE_PROMPTS.tutorial
  } else if (keyword.includes('实战') || keyword.includes('项目') || keyword.includes('案例')) {
    return ARTICLE_PROMPTS.practical
  } else if (keyword.includes('对比') || keyword.includes('区别') || keyword.includes('选择')) {
    return ARTICLE_PROMPTS.comparison
  } else {
    return ARTICLE_PROMPTS.tutorial // 默认使用教程模板
  }
}

// 调用DeepSeek API
async function generateArticle(keyword: string) {
  const prompt = getPromptTemplate(keyword).replace('{{keyword}}', keyword)
  
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    })

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0].message.content

    // 尝试解析JSON
    try {
      const articleData = JSON.parse(content)
      
      // 计算SEO和可读性评分
      const seoScore = calculateSEO(articleData.title, articleData.content, keyword)
      const readability = calculateReadability(articleData.content)
      const wordCount = articleData.content.length

      return {
        ...articleData,
        keyword,
        seoScore,
        readability,
        wordCount,
        generatedAt: new Date().toISOString()
      }
    } catch (parseError) {
      // 如果返回的不是JSON格式，尝试提取标题和内容
      const lines = content.split('\n')
      const title = `Python ${keyword} 完整指南`
      
      return {
        title,
        description: `关于${keyword}的详细教程和实践指南`,
        content: content,
        tags: [keyword, 'python', '教程'],
        difficulty: '中级',
        keyword,
        seoScore: calculateSEO(title, content, keyword),
        readability: calculateReadability(content),
        wordCount: content.length,
        generatedAt: new Date().toISOString()
      }
    }
  } catch (error) {
    console.error(`生成文章失败 (${keyword}):`, error)
    throw error
  }
}

export async function POST(request: NextRequest) {
  try {
    const { keywords } = await request.json()
    
    if (!keywords || !Array.isArray(keywords)) {
      return NextResponse.json({ error: '请提供关键词数组' }, { status: 400 })
    }

    const articles = []
    const errors = []

    // 批量生成文章
    for (let i = 0; i < keywords.length; i++) {
      const keyword = keywords[i].trim()
      if (!keyword) continue

      try {
        console.log(`正在生成文章: ${keyword} (${i + 1}/${keywords.length})`)
        const article = await generateArticle(keyword)
        articles.push(article)
        
        // 添加延迟避免API限制
        if (i < keywords.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
      } catch (error) {
        console.error(`生成失败: ${keyword}`, error)
        errors.push({ keyword, error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }

    return NextResponse.json({
      success: true,
      articles,
      errors,
      summary: {
        total: keywords.length,
        success: articles.length,
        failed: errors.length
      }
    })

  } catch (error) {
    console.error('批量生成失败:', error)
    return NextResponse.json(
      { error: '服务器错误', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}