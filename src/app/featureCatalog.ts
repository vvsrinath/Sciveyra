/**
 * Single source of truth for workspace navigation and feature discovery.
 *
 * Every in-app tool is listed exactly once, grouped by the job it does:
 * where you start, how you research, how you analyse, how you build visuals
 * and where to get help. Shell (sidebar + quick switch), Home and the landing
 * page read from this file so the order never drifts between surfaces.
 */
import type { LucideIcon } from 'lucide-react'
import {
  BookOpen, Compass, FileImage, FileText, FlaskConical, FolderOpen, Grid2X2, History,
  Home, Image as ImageIcon, Layers, LineChart, Mail, Network, Search, Settings,
  WandSparkles
} from 'lucide-react'

export type Feature = {
  id: string
  label: string
  to: string
  icon: LucideIcon
  /** One-line description used on Home cards and in the quick-switch list. */
  desc: string
  /** Extra terms so search finds a tool by what a person would actually type. */
  keywords: string[]
}

export type FeatureGroup = {
  id: string
  title: string
  /** Short hint shown next to the group title. */
  hint: string
  items: Feature[]
}

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    hint: 'Start here',
    items: [
      { id: 'home', label: 'Home', to: '/home', icon: Home, desc: 'Your dashboard, recent work and local storage at a glance.', keywords: ['dashboard', 'overview', 'start'] },
      { id: 'projects', label: 'Projects', to: '/projects', icon: FolderOpen, desc: 'Every saved dataset, graph, figure, draft and reference in one library.', keywords: ['library', 'files', 'saved', 'collection'] },
      { id: 'history', label: 'Version History', to: '/history', icon: History, desc: 'Browse and restore snapshots of your saved work.', keywords: ['versions', 'restore', 'backup', 'snapshots'] }
    ]
  },
  {
    id: 'research',
    title: 'Research & writing',
    hint: 'Find sources and draft',
    items: [
      { id: 'navigator', label: 'Reference Finder', to: '/navigator', icon: Search, desc: 'Search free open-access metadata across five providers, with honest errors.', keywords: ['papers', 'openalex', 'crossref', 'doi', 'search', 'literature'] },
      { id: 'references', label: 'Reference Manager', to: '/references', icon: BookOpen, desc: 'Keep a deduplicated BibTeX/RIS library and format citations.', keywords: ['bibtex', 'ris', 'citations', 'library', 'doi'] },
      { id: 'writing', label: 'Writing Lab', to: '/writing', icon: FileText, desc: 'Draft manuscripts with outlines, citations and a claim–evidence map.', keywords: ['manuscript', 'draft', 'docx', 'markdown', 'citations'] },
      { id: 'rewriter', label: 'Paragraph Rewriter', to: '/rewriter', icon: WandSparkles, desc: 'Rewrite prose locally without a paid AI API.', keywords: ['rewrite', 'paraphrase', 'humanise', 'edit', 'text'] }
    ]
  },
  {
    id: 'data',
    title: 'Data & analysis',
    hint: 'Import, plot and analyse',
    items: [
      { id: 'graphs', label: 'Graph Studio', to: '/graphs', icon: LineChart, desc: 'Import CSV/Excel, plot and analyse data with transparent statistics.', keywords: ['chart', 'plot', 'csv', 'excel', 'statistics', 'fit', 'regression'] },
      { id: 'three-d', label: '3D Graph Studio', to: '/three-d', icon: Layers, desc: 'Explore XYZ data as surfaces, meshes and 3D scatter plots.', keywords: ['3d', 'surface', 'mesh', 'scatter', 'xyz'] }
    ]
  },
  {
    id: 'visuals',
    title: 'Figures & visuals',
    hint: 'Create publication visuals',
    items: [
      { id: 'figures', label: 'Figure Composer', to: '/figures', icon: Grid2X2, desc: 'Combine panels into publication-ready multi-part figures.', keywords: ['panels', 'figure', 'layout', 'compose', 'publication'] },
      { id: 'images', label: 'Image Studio', to: '/images', icon: ImageIcon, desc: 'Crop, adjust, annotate and export raster images.', keywords: ['photo', 'raster', 'crop', 'image', 'export'] },
      { id: 'vector', label: 'Vector Studio', to: '/vector', icon: FileImage, desc: 'Trace line art into clean, scalable SVG paths.', keywords: ['svg', 'trace', 'vector', 'line art', 'logo'] },
      { id: 'diagrams', label: 'Diagram Studio', to: '/diagrams', icon: Network, desc: 'Map methods, study flows and concept diagrams.', keywords: ['diagram', 'flowchart', 'methods', 'concept map'] }
    ]
  },
  {
    id: 'resources',
    title: 'Resources & support',
    hint: 'Guides and checks',
    items: [
      { id: 'toolkit', label: 'Research Toolkit', to: '/toolkit', icon: Compass, desc: 'Native equivalents plus an honest, licence-labelled tool directory.', keywords: ['directory', 'tools', 'guide', 'directory', 'help'] },
      { id: 'tester', label: 'Feature Tester', to: '/tester', icon: FlaskConical, desc: 'Run built-in checks across every tool.', keywords: ['test', 'diagnostics', 'checks', 'health'] }
    ]
  }
]

/** Utility links pinned to the bottom of the sidebar, outside the workflow. */
export const UTILITY_FEATURES: Feature[] = [
  { id: 'settings', label: 'Settings', to: '/settings', icon: Settings, desc: 'Backup, restore, privacy and app details.', keywords: ['backup', 'restore', 'privacy', 'theme'] },
  { id: 'contact', label: 'Contact Developer', to: '/contact', icon: Mail, desc: 'Public profiles and a note to the developer.', keywords: ['contact', 'support', 'email', 'developer'] }
]

export const ALL_FEATURES: Feature[] = [
  ...FEATURE_GROUPS.flatMap((group) => group.items),
  ...UTILITY_FEATURES
]

export function findFeature(pathname: string): Feature | undefined {
  return ALL_FEATURES.find((feature) => feature.to === pathname)
}

/** Case-insensitive match over label, description and keywords. */
export function searchFeatures(query: string): Feature[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return ALL_FEATURES
  return ALL_FEATURES.filter((feature) => {
    const haystack = [feature.label, feature.desc, ...feature.keywords].join(' ').toLowerCase()
    return haystack.includes(needle)
  })
}
