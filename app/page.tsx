'use client'

import { useState } from 'react'

export default function HomePage() {
  const [keywords, setKeywords] = useState('')
  const [articles, setArticles] = useState<any[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleGenerate = async () => {
    if (!keywords.trim()) {
      alert('请输入关键词列表')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    const keywordList = keywords.split('\n').filter(k => k.trim())
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: keywordList,
          onProgress: (progress: number) => setProgress(progress)
        }),
      })

      const data = await response.json()
      setArticles(data.articles || [])
    } catch (error) {
      console.error('生成失败:', error)
      alert('生成失败，请重试')
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadMarkdown = (article: any) => {
    const content = `# ${article.title}\n\n${article.content}`
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${article.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-python-blue/10 via-white to-python-yellow/10">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-python-blue rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">🐍</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Python内容生成器</h1>
              <p className="text-gray-600">基于关键词的SEO文章批量生成工具</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 输入区域 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">关键词输入</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Python长尾关键词（每行一个）
                </label>
                <textarea
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder={`python基础教程\npython爬虫入门\npython数据分析\npython面试题\n...`}
                  className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-python-blue focus:border-transparent resize-none"
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex-1 bg-python-blue hover:bg-python-blue/90 disabled:opacity-50 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  {isGenerating ? '生成中...' : '批量生成文章'}
                </button>
                <button
                  onClick={() => {
                    setKeywords('')
                    setArticles([])
                    setProgress(0)
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  清空
                </button>
              </div>

              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>生成进度</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-python-blue h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 统计信息 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">生成统计</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-python-blue/10 p-4 rounded-lg">
                <div className="text-2xl font-bold text-python-blue">{articles.length}</div>
                <div className="text-sm text-gray-600">已生成文章</div>
              </div>
              <div className="bg-python-yellow/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-yellow-700">
                  {articles.reduce((sum, article) => sum + (article.wordCount || 0), 0)}
                </div>
                <div className="text-sm text-gray-600">总字数</div>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-700">
                  {articles.filter(a => a.seoScore >= 80).length}
                </div>
                <div className="text-sm text-gray-600">高质量文章</div>
              </div>
              <div className="bg-blue-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">
                  {articles.filter(a => a.readability >= 70).length}
                </div>
                <div className="text-sm text-gray-600">易读性良好</div>
              </div>
            </div>
          </div>
        </div>

        {/* 文章列表 */}
        {articles.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-6">生成的文章</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-lg line-clamp-2">{article.title}</h3>
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        article.seoScore >= 80 
                          ? 'bg-green-100 text-green-700' 
                          : article.seoScore >= 60 
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                      }`}>
                        SEO: {article.seoScore}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{article.description}</p>
                  
                  <div className="flex justify-between items-center text-xs text-gray-500 mb-4">
                    <span>字数: {article.wordCount}</span>
                    <span>可读性: {article.readability}%</span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => downloadMarkdown(article)}
                      className="flex-1 bg-python-blue text-white py-2 px-4 rounded-lg hover:bg-python-blue/90 transition-colors text-sm"
                    >
                      下载 MD
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`# ${article.title}\n\n${article.content}`)
                        alert('已复制到剪贴板')
                      }}
                      className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                    >
                      复制
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}