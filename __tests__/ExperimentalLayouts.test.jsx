import { render, screen } from '@testing-library/react'
import CreativeLayout from '../components/CreativeLayout'
import { EXPERIMENTAL_LAYOUT_IDS, hashString, splitSpotlight, toBubbles } from '../components/ExperimentalLayouts'
import { CREATIVE_LAYOUTS, LAYOUT_CATEGORIES, getExportPalettes, getLayoutMeta } from '../lib/exportLayouts'

const poem = {
  title: 'Where the light rests',
  fullText: 'The garden keeps a little light\nFor every heart that comes at night.\n\nAnd morning finds it, still awake.',
}

const renderLayout = (template, props = {}) => render(
  <CreativeLayout
    template={template}
    colors={getExportPalettes()[template][0]}
    poem={poem}
    width={1080}
    displayAuthor="Avery"
    {...props}
  />
)

describe('experimental layout helpers', () => {
  it('turns stanzas into chat bubbles, or lines when there is a single stanza', () => {
    expect(toBubbles(poem.fullText)).toEqual([
      'The garden keeps a little light\nFor every heart that comes at night.',
      'And morning finds it, still awake.',
    ])
    expect(toBubbles('one\ntwo\n\n')).toEqual(['one', 'two'])
    expect(toBubbles('')).toEqual([])
  })

  it('spotlights the first non-empty line and keeps the rest', () => {
    expect(splitSpotlight('\n  First line  \nsecond\nthird')).toEqual({ featured: 'First line', rest: 'second\nthird' })
    expect(splitSpotlight('   ')).toEqual({ featured: '', rest: '' })
  })

  it('hashes deterministically so collage styling is stable between preview and export', () => {
    expect(hashString('light:3')).toBe(hashString('light:3'))
    expect(hashString('light:3')).not.toBe(hashString('light:4'))
  })
})

describe('experimental layouts registry', () => {
  it('registers every experimental layout with metadata, palettes and the New experiments category', () => {
    expect(LAYOUT_CATEGORIES.map(c => c.id)).toContain('new')
    const palettes = getExportPalettes()
    for (const id of EXPERIMENTAL_LAYOUT_IDS) {
      const meta = getLayoutMeta(id)
      expect(meta.id).toBe(id)
      expect(meta.category).toBe('new')
      expect(meta.defaultDecorText).toBeTruthy()
      expect(palettes[id].length).toBeGreaterThanOrEqual(3)
    }
    expect(CREATIVE_LAYOUTS.filter(l => l.category === 'new').map(l => l.id)).toEqual(EXPERIMENTAL_LAYOUT_IDS)
  })

  it('offers layouts that put the title at the bottom by default', () => {
    expect(getLayoutMeta('runon').defaultTitlePosition).toBe('bottom')
    expect(getLayoutMeta('spotlight').defaultTitlePosition).toBe('bottom')
  })
})

describe.each(EXPERIMENTAL_LAYOUT_IDS)('%s layout', (id) => {
  it('renders every line, the title as a heading and the author', () => {
    const { container } = renderLayout(id)
    const artwork = container.querySelector(`[data-layout="${id}"]`)
    expect(artwork).toBeInTheDocument()
    for (const line of poem.fullText.split('\n').filter(Boolean)) expect(artwork.textContent).toContain(line)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(poem.title)
    expect(screen.getByText('— Avery')).toBeInTheDocument()
  })

  it('can hide the title and the author', () => {
    renderLayout(id, { showTitle: false, showAuthor: false })
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    expect(screen.queryByText('— Avery')).not.toBeInTheDocument()
  })

  it('moves the title after the poem when set to bottom, and before it when set to top', () => {
    const order = (titlePosition) => {
      const { container, unmount } = renderLayout(id, { titlePosition })
      const heading = container.querySelector('h1')
      const firstLine = [...container.querySelectorAll('[data-layout] *')]
        .find(el => el.textContent.includes('garden') && ![...el.children].some(child => child.textContent.includes('garden')))
      const after = heading.compareDocumentPosition(firstLine) & Node.DOCUMENT_POSITION_FOLLOWING
      unmount()
      return after ? 'title-first' : 'poem-first'
    }
    expect(order('top')).toBe('title-first')
    expect(order('bottom')).toBe('poem-first')
  })

  it('shows, edits and hides its layout text', () => {
    const { rerender, container } = renderLayout(id)
    expect(container.textContent).toContain(getLayoutMeta(id).defaultDecorText)

    const colors = getExportPalettes()[id][0]
    rerender(<CreativeLayout template={id} colors={colors} poem={poem} width={1080} displayAuthor="Avery" decorText="My own caption" />)
    expect(container.textContent).toContain('My own caption')

    rerender(<CreativeLayout template={id} colors={colors} poem={poem} width={1080} displayAuthor="Avery" showDecorText={false} decorText="My own caption" />)
    expect(container.textContent).not.toContain('My own caption')
    expect(container.textContent).not.toContain(getLayoutMeta(id).defaultDecorText)
  })
})
