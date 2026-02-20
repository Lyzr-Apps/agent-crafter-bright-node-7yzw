'use client'

import React, { useState, useCallback, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiSearch, FiEdit3, FiImage, FiDownload, FiCopy, FiCheck, FiChevronDown, FiChevronUp, FiTarget, FiTrendingUp, FiZap, FiLayers, FiType, FiFileText, FiExternalLink, FiLoader, FiAlertCircle, FiActivity } from 'react-icons/fi'

// ---- Constants ----
const MANAGER_AGENT_ID = '699837ee0b3f0d6fd42f7947'
const DESIGNER_AGENT_ID = '699837ee0b3f0d6fd42f794b'

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Marketing Coordinator', role: 'Manager - orchestrates SEO + Content agents' },
  { id: '699837d06b3b90a00be026e2', name: 'SEO Research Agent', role: 'Sub-agent - keyword & competitive analysis' },
  { id: '699837d09001d9f46a0ef702', name: 'Content Writer Agent', role: 'Sub-agent - landing page copy generation' },
  { id: DESIGNER_AGENT_ID, name: 'Graphic Designer Agent', role: 'Independent - ad creative image generation' },
]

// ---- Interfaces ----
interface TargetKeyword {
  keyword: string
  volume: string
  difficulty: string
  intent: string
}

interface QuickWin {
  keyword: string
  reason: string
}

interface ContentStructure {
  suggested_h1?: string
  suggested_h2s?: string[]
  recommended_word_count?: string
  content_type?: string
}

interface SeoReport {
  target_keywords?: TargetKeyword[]
  competitive_insights?: string[]
  content_structure?: ContentStructure
  quick_wins?: QuickWin[]
}

interface BodySection {
  header: string
  content: string
}

interface LandingPageCopy {
  headline?: string
  subheadlines?: string[]
  body_sections?: BodySection[]
  meta_description?: string
  cta_suggestions?: string[]
}

interface DesignData {
  creative_description?: string
  design_rationale?: string
  suggested_formats?: string[]
}

interface ArtifactFile {
  file_url: string
  name: string
  format_type: string
}

// ---- Sample Data ----
const SAMPLE_SEO: SeoReport = {
  target_keywords: [
    { keyword: 'AI marketing automation', volume: '12,400', difficulty: 'Medium', intent: 'Commercial' },
    { keyword: 'marketing AI tools 2025', volume: '8,900', difficulty: 'Easy', intent: 'Informational' },
    { keyword: 'automated content marketing', volume: '6,200', difficulty: 'Hard', intent: 'Commercial' },
    { keyword: 'AI campaign builder', volume: '3,800', difficulty: 'Easy', intent: 'Transactional' },
    { keyword: 'smart marketing platform', volume: '5,100', difficulty: 'Medium', intent: 'Navigational' },
  ],
  competitive_insights: [
    'Top competitors focus heavily on case studies and ROI calculators to drive conversions.',
    'Most competing pages average 2,500+ words with comprehensive feature breakdowns.',
    'Video content on landing pages increases engagement by 40% in this niche.',
    'Competitors underutilize long-tail keywords around specific industry verticals.',
  ],
  content_structure: {
    suggested_h1: 'Transform Your Marketing with AI-Powered Automation',
    suggested_h2s: [
      'Why AI Marketing Matters in 2025',
      'Key Features That Drive Results',
      'Real ROI: Customer Success Stories',
      'Getting Started in Minutes',
    ],
    recommended_word_count: '2,200 - 2,800 words',
    content_type: 'Long-form Landing Page',
  },
  quick_wins: [
    { keyword: 'AI campaign builder', reason: 'Low difficulty with high commercial intent - ideal for conversion-focused content' },
    { keyword: 'marketing AI tools 2025', reason: 'Trending keyword with easy difficulty - great for capturing informational traffic' },
    { keyword: 'automated email sequences', reason: 'Low competition gap identified in competitor analysis' },
  ],
}

const SAMPLE_COPY: LandingPageCopy = {
  headline: 'Transform Your Marketing with AI-Powered Automation',
  subheadlines: [
    'Build smarter campaigns in half the time',
    'From strategy to execution, all in one platform',
    'Trusted by 10,000+ marketing teams worldwide',
  ],
  body_sections: [
    {
      header: 'Why AI Marketing Matters in 2025',
      content: 'The marketing landscape is evolving faster than ever. AI-powered tools are no longer a luxury -- they are essential for teams that want to stay competitive. Our platform leverages cutting-edge machine learning to analyze your audience, optimize your messaging, and deliver campaigns that convert.',
    },
    {
      header: 'Key Features That Drive Results',
      content: 'From intelligent audience segmentation to predictive content optimization, every feature is designed to maximize your ROI. Our drag-and-drop campaign builder makes it easy to create multi-channel campaigns, while our analytics dashboard gives you real-time insights into performance.',
    },
    {
      header: 'Real ROI: Customer Success Stories',
      content: 'Marketing teams using our platform see an average 3.2x increase in conversion rates and 45% reduction in campaign setup time. Join thousands of teams that have already transformed their marketing operations.',
    },
  ],
  meta_description: 'Discover the AI marketing platform that helps teams build smarter campaigns, optimize content, and drive measurable results. Start your free trial today.',
  cta_suggestions: [
    'Start Your Free Trial',
    'See It In Action',
    'Book a Demo',
    'Get Started Free',
  ],
}

// ---- Helpers ----
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findInResponse(data: any): { seo: SeoReport | null; copy: LandingPageCopy | null } {
  if (!data || typeof data !== 'object') return { seo: null, copy: null }

  if (data.seo_report) {
    return { seo: data.seo_report, copy: data.landing_page_copy ?? null }
  }

  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      return findInResponse(parsed)
    } catch {
      return { seo: null, copy: null }
    }
  }

  for (const key of Object.keys(data)) {
    if (typeof data[key] === 'object' && data[key] !== null) {
      const found = findInResponse(data[key])
      if (found.seo) return found
    }
    if (typeof data[key] === 'string') {
      try {
        const parsed = JSON.parse(data[key])
        const found = findInResponse(parsed)
        if (found.seo) return found
      } catch { /* continue */ }
    }
  }

  return { seo: null, copy: null }
}

function getDifficultyColor(difficulty: string): string {
  const d = difficulty?.toLowerCase() ?? ''
  if (d.includes('easy') || d.includes('low')) return 'bg-green-100 text-green-800 border-green-200'
  if (d.includes('hard') || d.includes('high')) return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-amber-100 text-amber-800 border-amber-200'
}

function getIntentColor(intent: string): string {
  const i = intent?.toLowerCase() ?? ''
  if (i.includes('commercial') || i.includes('transactional')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (i.includes('informational')) return 'bg-purple-100 text-purple-800 border-purple-200'
  return 'bg-gray-100 text-gray-700 border-gray-200'
}

// ---- ErrorBoundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Section Components ----

function StepIndicator({ step }: { step: number }) {
  const steps = [
    { num: 1, label: 'Campaign Brief' },
    { num: 2, label: 'SEO & Content' },
    { num: 3, label: 'Ad Creatives' },
  ]
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      {steps.map((s, idx) => (
        <React.Fragment key={s.num}>
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${step >= s.num ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground'}`}>
              {step > s.num ? <FiCheck className="w-4 h-4" /> : s.num}
            </div>
            <span className={`text-xs font-medium tracking-tight hidden sm:inline ${step >= s.num ? 'text-foreground' : 'text-muted-foreground'}`}>{s.label}</span>
          </div>
          {idx < steps.length - 1 && (
            <div className={`w-8 md:w-16 h-0.5 rounded-full transition-all duration-300 ${step > s.num ? 'bg-primary' : 'bg-muted'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

function CollapsibleSection({ title, icon, children, defaultOpen = true }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-2">
            {icon}
            <span className="font-semibold text-sm tracking-tight">{title}</span>
          </div>
          {open ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3 pb-3">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

function SeoReportPanel({ seoReport, onCopy }: { seoReport: SeoReport; onCopy: (text: string) => void }) {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-lg overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg tracking-tight">
            <FiSearch className="w-5 h-5 text-primary" />
            SEO Research Report
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onCopy(JSON.stringify(seoReport, null, 2))} className="text-muted-foreground hover:text-foreground">
            <FiCopy className="w-4 h-4 mr-1" /> Copy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {/* Target Keywords */}
        <CollapsibleSection title="Target Keywords" icon={<FiTarget className="w-4 h-4 text-primary" />}>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold">Keyword</TableHead>
                  <TableHead className="text-xs font-semibold">Volume</TableHead>
                  <TableHead className="text-xs font-semibold">Difficulty</TableHead>
                  <TableHead className="text-xs font-semibold">Intent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(seoReport?.target_keywords) && seoReport.target_keywords.map((kw, i) => (
                  <TableRow key={i} className="hover:bg-muted/30">
                    <TableCell className="text-sm font-medium">{kw?.keyword ?? ''}</TableCell>
                    <TableCell className="text-sm">{kw?.volume ?? ''}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getDifficultyColor(kw?.difficulty ?? '')}`}>
                        {kw?.difficulty ?? ''}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getIntentColor(kw?.intent ?? '')}`}>
                        {kw?.intent ?? ''}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CollapsibleSection>

        <Separator />

        {/* Competitive Insights */}
        <CollapsibleSection title="Competitive Insights" icon={<FiTrendingUp className="w-4 h-4 text-primary" />}>
          <div className="space-y-2">
            {Array.isArray(seoReport?.competitive_insights) && seoReport.competitive_insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border/50">
                <FiZap className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <p className="text-sm leading-relaxed">{typeof insight === 'string' ? insight : String(insight)}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>

        <Separator />

        {/* Content Structure */}
        <CollapsibleSection title="Content Structure" icon={<FiLayers className="w-4 h-4 text-primary" />}>
          <div className="space-y-3">
            {seoReport?.content_structure?.suggested_h1 && (
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Suggested H1</Label>
                <p className="text-sm font-semibold mt-1">{seoReport.content_structure.suggested_h1}</p>
              </div>
            )}
            {Array.isArray(seoReport?.content_structure?.suggested_h2s) && seoReport.content_structure.suggested_h2s.length > 0 && (
              <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Suggested H2s</Label>
                <ul className="mt-1 space-y-1">
                  {seoReport.content_structure.suggested_h2s.map((h2, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold flex-shrink-0">{i + 1}</span>
                      {h2}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex gap-4 flex-wrap">
              {seoReport?.content_structure?.recommended_word_count && (
                <div className="flex items-center gap-1">
                  <FiFileText className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Word count:</span>
                  <span className="text-xs font-medium">{seoReport.content_structure.recommended_word_count}</span>
                </div>
              )}
              {seoReport?.content_structure?.content_type && (
                <div className="flex items-center gap-1">
                  <FiType className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Type:</span>
                  <span className="text-xs font-medium">{seoReport.content_structure.content_type}</span>
                </div>
              )}
            </div>
          </div>
        </CollapsibleSection>

        <Separator />

        {/* Quick Wins */}
        <CollapsibleSection title="Quick Wins" icon={<FiZap className="w-4 h-4 text-accent" />}>
          <div className="space-y-2">
            {Array.isArray(seoReport?.quick_wins) && seoReport.quick_wins.map((qw, i) => (
              <div key={i} className="p-3 rounded-lg border border-accent/20 bg-accent/5">
                <p className="text-sm font-semibold text-foreground">{qw?.keyword ?? ''}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{qw?.reason ?? ''}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      </CardContent>
    </Card>
  )
}

function LandingPageCopyPanel({ copy, onCopy }: { copy: LandingPageCopy; onCopy: (text: string) => void }) {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-lg overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg tracking-tight">
            <FiEdit3 className="w-5 h-5 text-primary" />
            Landing Page Copy
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onCopy(JSON.stringify(copy, null, 2))} className="text-muted-foreground hover:text-foreground">
            <FiCopy className="w-4 h-4 mr-1" /> Copy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Headline */}
        {copy?.headline && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/10">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Headline</Label>
            <h2 className="text-xl font-bold tracking-tight mt-1 leading-tight">{copy.headline}</h2>
          </div>
        )}

        {/* Subheadlines */}
        {Array.isArray(copy?.subheadlines) && copy.subheadlines.length > 0 && (
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Subheadlines</Label>
            <div className="mt-2 space-y-2">
              {copy.subheadlines.map((sub, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  <p className="text-sm font-medium">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Body Sections */}
        {Array.isArray(copy?.body_sections) && copy.body_sections.length > 0 && (
          <div className="space-y-4">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Body Sections</Label>
            {copy.body_sections.map((section, i) => (
              <div key={i} className="p-4 rounded-lg border border-border/60 bg-background/50">
                <h3 className="font-semibold text-sm mb-2">{section?.header ?? ''}</h3>
                <div className="text-sm text-muted-foreground leading-relaxed">
                  {renderMarkdown(section?.content ?? '')}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Meta Description */}
        {copy?.meta_description && (
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <FiExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Meta Description</Label>
            </div>
            <p className="text-sm italic text-muted-foreground leading-relaxed">{copy.meta_description}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">{copy.meta_description.length} characters</p>
          </div>
        )}

        {/* CTA Suggestions */}
        {Array.isArray(copy?.cta_suggestions) && copy.cta_suggestions.length > 0 && (
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">CTA Suggestions</Label>
            <div className="flex flex-wrap gap-2">
              {copy.cta_suggestions.map((cta, i) => (
                <Badge key={i} variant="secondary" className="px-3 py-1.5 text-sm font-medium bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors cursor-default">
                  {cta}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CreativesGallery({ images, designData }: { images: ArtifactFile[]; designData: DesignData | null }) {
  const handleDownload = (url: string, name: string) => {
    const a = document.createElement('a')
    a.href = url
    a.download = name || 'creative'
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleDownloadAll = () => {
    if (Array.isArray(images)) {
      images.forEach((img) => {
        if (img?.file_url) {
          handleDownload(img.file_url, img?.name ?? 'creative')
        }
      })
    }
  }

  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-lg overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-lg tracking-tight">
            <FiImage className="w-5 h-5 text-primary" />
            Ad Creatives Gallery
          </CardTitle>
          {Array.isArray(images) && images.length > 1 && (
            <Button variant="outline" size="sm" onClick={handleDownloadAll} className="text-sm">
              <FiDownload className="w-4 h-4 mr-1" /> Download All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Design Rationale */}
        {designData?.design_rationale && (
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Design Rationale</Label>
            <div className="mt-1 text-sm leading-relaxed">{renderMarkdown(designData.design_rationale)}</div>
          </div>
        )}

        {/* Creative Description */}
        {designData?.creative_description && (
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Creative Description</Label>
            <div className="mt-1 text-sm leading-relaxed">{renderMarkdown(designData.creative_description)}</div>
          </div>
        )}

        {/* Suggested Formats */}
        {Array.isArray(designData?.suggested_formats) && designData.suggested_formats.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {designData.suggested_formats.map((fmt, i) => (
              <Badge key={i} variant="outline" className="text-xs">{fmt}</Badge>
            ))}
          </div>
        )}

        {/* Image Grid */}
        {Array.isArray(images) && images.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img, i) => (
              <div key={i} className="group relative rounded-xl overflow-hidden border border-border/60 bg-background/50 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="aspect-square relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img?.file_url ?? ''}
                    alt={img?.name ?? `Creative ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                    <Button variant="secondary" size="sm" className="opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg" onClick={() => handleDownload(img?.file_url ?? '', img?.name ?? 'creative')}>
                      <FiDownload className="w-4 h-4 mr-1" /> Download
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-xs font-medium truncate">{img?.name ?? `Creative ${i + 1}`}</p>
                  {img?.format_type && (
                    <Badge variant="secondary" className="mt-1 text-xs">{img.format_type}</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {(!Array.isArray(images) || images.length === 0) && !designData?.creative_description && (
          <div className="text-center py-8 text-muted-foreground">
            <FiImage className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No creatives generated yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-sm">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="flex items-center gap-2 text-sm tracking-tight text-muted-foreground">
          <FiActivity className="w-4 h-4" />
          Agent Network
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {AGENTS.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className={`flex items-center gap-2 p-2 rounded-lg border transition-all duration-300 ${isActive ? 'border-primary/40 bg-primary/5 shadow-sm' : 'border-transparent bg-muted/30'}`}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                <div className="min-w-0">
                  <p className={`text-xs font-medium truncate ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{agent.name}</p>
                  <p className="text-xs text-muted-foreground/60 truncate">{agent.role}</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function LoadingSection({ stage }: { stage: 'research' | 'creatives' }) {
  const messages = stage === 'research'
    ? ['Analyzing SEO landscape...', 'Researching keywords and competition...', 'Writing optimized copy...']
    : ['Designing ad creatives...', 'Generating visual assets...', 'Finalizing designs...']

  const [msgIdx, setMsgIdx] = useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % messages.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-lg overflow-hidden">
      <CardContent className="py-12">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">{messages[msgIdx]}</p>
            <p className="text-xs text-muted-foreground mt-1">This may take a minute or two</p>
          </div>
          <div className="w-64 space-y-2 mt-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ---- Main Page ----
export default function Page() {
  // Form state
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('professional')
  const [goal, setGoal] = useState('awareness')

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Agent results
  const [seoReport, setSeoReport] = useState<SeoReport | null>(null)
  const [landingPageCopy, setLandingPageCopy] = useState<LandingPageCopy | null>(null)
  const [designData, setDesignData] = useState<DesignData | null>(null)
  const [creativeImages, setCreativeImages] = useState<ArtifactFile[]>([])

  // Loading & errors
  const [loadingResearch, setLoadingResearch] = useState(false)
  const [loadingCreatives, setLoadingCreatives] = useState(false)
  const [errorResearch, setErrorResearch] = useState<string | null>(null)
  const [errorCreatives, setErrorCreatives] = useState<string | null>(null)

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Copy feedback
  const [copiedSection, setCopiedSection] = useState<string | null>(null)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Determine current step
  const getCurrentStep = (): number => {
    if (showSample) {
      if (creativeImages.length > 0) return 3
      if (seoReport || landingPageCopy) return 2
    }
    if (loadingCreatives || creativeImages.length > 0 || designData) return 3
    if (loadingResearch || seoReport || landingPageCopy) return 2
    return 1
  }

  const handleCopy = useCallback(async (text: string, section?: string) => {
    await copyToClipboard(text)
    setCopiedSection(section ?? 'data')
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    copyTimeoutRef.current = setTimeout(() => setCopiedSection(null), 2000)
  }, [])

  const handleResearchAndWrite = useCallback(async () => {
    if (!topic.trim()) return

    setLoadingResearch(true)
    setErrorResearch(null)
    setSeoReport(null)
    setLandingPageCopy(null)
    setDesignData(null)
    setCreativeImages([])
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Create a comprehensive marketing campaign for the following:
Topic/Brief: ${topic}
${audience ? `Target Audience: ${audience}` : ''}
Tone: ${tone}
Campaign Goal: ${goal}

Please provide:
1. A detailed SEO research report with target keywords, competitive insights, content structure recommendations, and quick wins.
2. Landing page copy with headline, subheadlines, body sections, meta description, and CTA suggestions.`

    try {
      const result: AIAgentResponse = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        const responseData = result?.response?.result
        const { seo, copy } = findInResponse(responseData)
        setSeoReport(seo)
        setLandingPageCopy(copy)

        if (!seo && !copy) {
          setErrorResearch('Response received but could not extract SEO report or landing page copy. The agent may have returned an unexpected format.')
        }
      } else {
        setErrorResearch(result?.error ?? result?.response?.message ?? 'Failed to get response from Marketing Coordinator agent.')
      }
    } catch (err) {
      setErrorResearch(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoadingResearch(false)
      setActiveAgentId(null)
    }
  }, [topic, audience, tone, goal])

  const handleGenerateCreatives = useCallback(async () => {
    setLoadingCreatives(true)
    setErrorCreatives(null)
    setDesignData(null)
    setCreativeImages([])
    setActiveAgentId(DESIGNER_AGENT_ID)

    const activeSeo = showSample ? SAMPLE_SEO : seoReport
    const activeCopy = showSample ? SAMPLE_COPY : landingPageCopy

    const message = `Create ad creatives for the following marketing campaign:

Headline: ${activeCopy?.headline ?? 'Marketing Campaign'}
Subheadlines: ${Array.isArray(activeCopy?.subheadlines) ? activeCopy.subheadlines.join(', ') : ''}
Target Keywords: ${Array.isArray(activeSeo?.target_keywords) ? activeSeo.target_keywords.map(k => k?.keyword).join(', ') : ''}
Campaign Goal: ${goal}
Tone: ${tone}
CTA: ${Array.isArray(activeCopy?.cta_suggestions) ? activeCopy.cta_suggestions[0] ?? '' : ''}

Please design visually compelling ad creatives that align with this campaign.`

    try {
      const result: AIAgentResponse = await callAIAgent(message, DESIGNER_AGENT_ID)

      if (result.success) {
        const images = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
        setCreativeImages(images)

        const dData = result?.response?.result
        if (dData && typeof dData === 'object') {
          setDesignData({
            creative_description: dData?.creative_description ?? dData?.text ?? '',
            design_rationale: dData?.design_rationale ?? '',
            suggested_formats: Array.isArray(dData?.suggested_formats) ? dData.suggested_formats : [],
          })
        }
      } else {
        setErrorCreatives(result?.error ?? result?.response?.message ?? 'Failed to generate creatives.')
      }
    } catch (err) {
      setErrorCreatives(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoadingCreatives(false)
      setActiveAgentId(null)
    }
  }, [showSample, seoReport, landingPageCopy, goal, tone])

  // Determine what to display
  const displaySeo = showSample ? SAMPLE_SEO : seoReport
  const displayCopy = showSample ? SAMPLE_COPY : landingPageCopy
  const displayImages = showSample ? [] : creativeImages
  const displayDesign = showSample ? null : designData
  const hasResults = displaySeo || displayCopy
  const hasCreatives = (Array.isArray(displayImages) && displayImages.length > 0) || displayDesign

  const currentStep = getCurrentStep()

  return (
    <ErrorBoundary>
      <div className="min-h-screen font-sans" style={{ background: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)' }}>
        {/* Header */}
        <header className="sticky top-0 z-30 backdrop-blur-[16px] bg-background/80 border-b border-border/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" style={{ background: 'linear-gradient(135deg, hsl(24, 95%, 53%), hsl(12, 80%, 50%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Marketing Command Center
              </h1>
              <p className="text-xs text-muted-foreground tracking-tight mt-0.5">AI-Powered Campaign Builder</p>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Section 1: Campaign Brief */}
          <section>
            <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] shadow-lg">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg tracking-tight">
                  <FiEdit3 className="w-5 h-5 text-primary" />
                  Campaign Brief
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Main input */}
                <div>
                  <Label htmlFor="topic" className="text-sm font-medium">Topic or Campaign Brief</Label>
                  <Textarea
                    id="topic"
                    placeholder="Enter your marketing topic or campaign brief..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    rows={4}
                    className="mt-1.5 resize-none bg-background/60 border-border/60 focus:border-primary/50"
                  />
                </div>

                {/* Optional fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
                    <Input
                      id="audience"
                      placeholder="e.g., Small business owners"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="mt-1.5 bg-background/60 border-border/60 focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Tone</Label>
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger className="mt-1.5 bg-background/60 border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="casual">Casual</SelectItem>
                        <SelectItem value="bold">Bold</SelectItem>
                        <SelectItem value="friendly">Friendly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Campaign Goal</Label>
                    <Select value={goal} onValueChange={setGoal}>
                      <SelectTrigger className="mt-1.5 bg-background/60 border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="awareness">Awareness</SelectItem>
                        <SelectItem value="conversion">Conversion</SelectItem>
                        <SelectItem value="traffic">Traffic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="flex flex-col items-center gap-4 pt-2">
                  <Button
                    size="lg"
                    onClick={handleResearchAndWrite}
                    disabled={!topic.trim() || loadingResearch}
                    className="w-full sm:w-auto px-8 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300"
                    style={{ background: 'linear-gradient(135deg, hsl(24, 95%, 53%), hsl(12, 80%, 50%))' }}
                  >
                    {loadingResearch ? (
                      <>
                        <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FiSearch className="w-4 h-4 mr-2" />
                        Research & Write
                      </>
                    )}
                  </Button>

                  <StepIndicator step={currentStep} />
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Error banner for research */}
          {errorResearch && (
            <div className="flex items-start gap-3 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
              <FiAlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Research Error</p>
                <p className="text-xs text-muted-foreground mt-1">{errorResearch}</p>
              </div>
            </div>
          )}

          {/* Loading state for research */}
          {loadingResearch && <LoadingSection stage="research" />}

          {/* Section 2: SEO & Content Output */}
          {hasResults && !loadingResearch && (
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest px-3">SEO & Content Output</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: SEO Report */}
                {displaySeo && (
                  <ScrollArea className="max-h-[800px]">
                    <SeoReportPanel seoReport={displaySeo} onCopy={(text) => handleCopy(text, 'seo')} />
                  </ScrollArea>
                )}

                {/* Right: Landing Page Copy */}
                {displayCopy && (
                  <ScrollArea className="max-h-[800px]">
                    <LandingPageCopyPanel copy={displayCopy} onCopy={(text) => handleCopy(text, 'copy')} />
                  </ScrollArea>
                )}
              </div>

              {/* Copy feedback */}
              {copiedSection && (
                <div className="flex items-center justify-center gap-2 text-sm text-primary">
                  <FiCheck className="w-4 h-4" />
                  <span>Copied to clipboard</span>
                </div>
              )}

              {/* Generate Ad Creatives button */}
              <div className="flex justify-center pt-2">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleGenerateCreatives}
                  disabled={loadingCreatives}
                  className="px-8 py-3 text-sm font-semibold border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {loadingCreatives ? (
                    <>
                      <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                      Designing...
                    </>
                  ) : (
                    <>
                      <FiImage className="w-4 h-4 mr-2" />
                      Generate Ad Creatives
                    </>
                  )}
                </Button>
              </div>
            </section>
          )}

          {/* Error banner for creatives */}
          {errorCreatives && (
            <div className="flex items-start gap-3 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
              <FiAlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Creative Generation Error</p>
                <p className="text-xs text-muted-foreground mt-1">{errorCreatives}</p>
              </div>
            </div>
          )}

          {/* Loading state for creatives */}
          {loadingCreatives && <LoadingSection stage="creatives" />}

          {/* Section 3: Ad Creatives Gallery */}
          {hasCreatives && !loadingCreatives && (
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest px-3">Ad Creatives</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <CreativesGallery images={displayImages} designData={displayDesign} />
            </section>
          )}

          {/* Empty state when toggle is off and no results */}
          {!showSample && !hasResults && !loadingResearch && !loadingCreatives && !errorResearch && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <FiTarget className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight mb-2">Ready to Launch Your Campaign</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                Enter your marketing topic above and click "Research & Write" to generate a comprehensive SEO report and optimized landing page copy. Toggle "Sample Data" to see an example first.
              </p>
            </div>
          )}

          {/* Agent Status Panel */}
          <section>
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </section>
        </main>
      </div>
    </ErrorBoundary>
  )
}
