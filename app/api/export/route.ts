import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { articles, format = 'markdown' } = await request.json()
    
    if (!articles || !Array.isArray(articles)) {
      return NextResponse.json({ error: '请提供文章数组' }, { status: 400 })
    }

    switch (format) {
      case 'markdown':
        return exportMarkdown(articles)
      case 'html':
        return exportHTML(articles)
      case 'json':
        return exportJSON(articles)
      case 'csv':
        return exportCSV(articles)
      case 'wordpress':
        return exportWordPress(articles)
      default:
        return NextResponse.json({ error: '不支持的导出格式' }, { status: 400 })
    }
  } catch (error) {
    console.error('导出失败:', error)
    return NextResponse.json({ error: '导出失败' }, { status: 500 })
  }
}

// Markdown格式导出
function exportMarkdown(articles: any[]) {
  const zipContent = articles.map(article => {
    const content = `---
title: ${article.title}
description: ${article.description}
keywords: ${article.keyword}
tags: [${article.tags?.join(', ') || ''}]
difficulty: ${article.difficulty}
seo_score: ${article.seoScore}
word_count: ${article.wordCount}
date: ${article.generatedAt}
---

# ${article.title}

${article.content}

---
**关键词**: ${article.keyword}  
**难度等级**: ${article.difficulty}  
**SEO评分**: ${article.seoScore}/100  
**可读性**: ${article.readability}/100  
**字数**: ${article.wordCount}
`
    
    return {
      filename: `${article.keyword.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.md`,
      content
    }
  })

  return NextResponse.json({
    format: 'markdown',
    files: zipContent,
    summary: `成功导出 ${articles.length} 篇文章为Markdown格式`
  })
}

// HTML格式导出
function exportHTML(articles: any[]) {
  const htmlContent = articles.map(article => {
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${article.title}</title>
    <meta name="description" content="${article.description}">
    <meta name="keywords" content="${article.keyword}, ${article.tags?.join(', ') || ''}">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 20px;
            color: #333;
        }
        h1, h2, h3 { color: #2c5282; }
        code { 
            background: #f7fafc; 
            padding: 2px 6px; 
            border-radius: 4px;
            font-family: 'Monaco', 'Courier New', monospace;
        }
        pre { 
            background: #2d3748; 
            color: #e2e8f0; 
            padding: 16px; 
            border-radius: 8px; 
            overflow-x: auto;
        }
        .meta {
            background: #f7fafc;
            padding: 16px;
            border-radius: 8px;
            border-left: 4px solid #4299e1;
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <div class="meta">
        <strong>关键词:</strong> ${article.keyword}<br>
        <strong>难度:</strong> ${article.difficulty}<br>
        <strong>SEO评分:</strong> ${article.seoScore}/100<br>
        <strong>字数:</strong> ${article.wordCount}<br>
        <strong>生成时间:</strong> ${new Date(article.generatedAt).toLocaleString('zh-CN')}
    </div>
    
    <h1>${article.title}</h1>
    <div class="content">
        ${markdownToHTML(article.content)}
    </div>
</body>
</html>`

    return {
      filename: `${article.keyword.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.html`,
      content: html
    }
  })

  return NextResponse.json({
    format: 'html',
    files: htmlContent,
    summary: `成功导出 ${articles.length} 篇文章为HTML格式`
  })
}

// JSON格式导出
function exportJSON(articles: any[]) {
  const jsonContent = JSON.stringify({
    exportTime: new Date().toISOString(),
    totalArticles: articles.length,
    averageSeoScore: Math.round(articles.reduce((sum, a) => sum + a.seoScore, 0) / articles.length),
    averageWordCount: Math.round(articles.reduce((sum, a) => sum + a.wordCount, 0) / articles.length),
    articles: articles
  }, null, 2)

  return NextResponse.json({
    format: 'json',
    files: [{
      filename: `python_articles_${Date.now()}.json`,
      content: jsonContent
    }],
    summary: `成功导出 ${articles.length} 篇文章为JSON格式`
  })
}

// CSV格式导出
function exportCSV(articles: any[]) {
  const headers = [
    '标题', '描述', '关键词', '难度', 'SEO评分', '可读性', '字数', 
    '标签', '生成时间', '内容长度', '内容预览'
  ]

  const csvRows = [
    headers.join(','),
    ...articles.map(article => [
      `"${article.title}"`,
      `"${article.description}"`,
      `"${article.keyword}"`,
      `"${article.difficulty}"`,
      article.seoScore,
      article.readability,
      article.wordCount,
      `"${article.tags?.join(';') || ''}"`,
      `"${article.generatedAt}"`,
      article.content.length,
      `"${article.content.substring(0, 100)}..."`
    ].join(','))
  ]

  return NextResponse.json({
    format: 'csv',
    files: [{
      filename: `python_articles_${Date.now()}.csv`,
      content: csvRows.join('\n')
    }],
    summary: `成功导出 ${articles.length} 篇文章为CSV格式`
  })
}

// WordPress格式导出
function exportWordPress(articles: any[]) {
  const wpContent = articles.map(article => {
    const wpXml = `
<item>
    <title><![CDATA[${article.title}]]></title>
    <description><![CDATA[${article.description}]]></description>
    <content:encoded><![CDATA[${markdownToHTML(article.content)}]]></content:encoded>
    <excerpt:encoded><![CDATA[${article.description}]]></excerpt:encoded>
    <wp:post_type>post</wp:post_type>
    <wp:status>draft</wp:status>
    <category domain="post_tag"><![CDATA[${article.keyword}]]></category>
    ${article.tags?.map((tag: string) => 
      `<category domain="post_tag"><![CDATA[${tag}]]></category>`
    ).join('\n    ') || ''}
    <wp:postmeta>
        <wp:meta_key>_yoast_wpseo_metadesc</wp:meta_key>
        <wp:meta_value><![CDATA[${article.description}]]></wp:meta_value>
    </wp:postmeta>
    <wp:postmeta>
        <wp:meta_key>_yoast_wpseo_focuskw</wp:meta_key>
        <wp:meta_value><![CDATA[${article.keyword}]]></wp:meta_value>
    </wp:postmeta>
</item>`

    return wpXml
  }).join('\n')

  const fullWpXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
    xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
    xmlns:content="http://purl.org/rss/1.0/modules/content/"
    xmlns:wfw="http://wellformedweb.org/CommentAPI/"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:wp="http://wordpress.org/export/1.2/">
<channel>
    <title>Python文章导入</title>
    <description>批量生成的Python技术文章</description>
    <generator>Python内容生成器</generator>
    ${wpContent}
</channel>
</rss>`

  return NextResponse.json({
    format: 'wordpress',
    files: [{
      filename: `python_articles_wordpress_${Date.now()}.xml`,
      content: fullWpXml
    }],
    summary: `成功导出 ${articles.length} 篇文章为WordPress导入格式`
  })
}

// 简单的Markdown转HTML
function markdownToHTML(markdown: string): string {
  return markdown
    .replace(/^### (.*)/gm, '<h3>$1</h3>')
    .replace(/^## (.*)/gm, '<h2>$1</h2>')
    .replace(/^# (.*)/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```([^```]+)```/gs, '<pre><code>$1</code></pre>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^/, '<p>')
    .replace(/$/, '</p>')
}