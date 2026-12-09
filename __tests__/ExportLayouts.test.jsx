import { render, screen, fireEvent, within } from '@testing-library/react'
import ExportModal from '../components/ExportModal'
import ExportPageClient from '../components/ExportPageClient'
import { ExportNode } from '../components/ExportEngine'
import { getExportPalettes, CREATIVE_LAYOUTS } from '../lib/exportLayouts'

jest.mock('next/navigation', () => ({ useRouter: () => ({}), useSearchParams: () => ({ get: () => null }) }))
jest.mock('html-to-image', () => ({ toJpeg: jest.fn(), toSvg: jest.fn() }))
const poem = { title: 'Where the light rests', fullText: 'The garden keeps a little light\nFor every heart that comes at night.' }
const author = { name: 'Avery', username: 'avery' }

for (const Component of [ExportModal, ExportPageClient]) {
  describe(Component.name, () => {
    it.each([
      ['Story format', 'White', '#ffffff'], ['Story format', 'Ivory', '#faf6ed'], ['Story format', 'Mist', '#edf2f5'],
      ['Love letter', 'Midnight', '#171923'], ['Love letter', 'Burgundy', '#301b26'], ['Love letter', 'Charcoal', '#202020'],
      ['Botanical press', 'Forest', '#142e26'], ['Celestial', 'Daybreak', '#f8f5ee'],
      ['Solstice', 'Ember', '#2b2327'], ['Tidal', 'Deep sea', '#142c3c'], ['Editorial', 'Ink', '#202124'],
      ['Gallery plaque', 'Obsidian', '#121316'], ['Cinema frame', 'Sepia reel', '#14100d'],
      ['Instant frame', 'Midnight', '#1d1e24'], ['Poetic receipt', 'Mint stub', '#c5d3cb'],
      ['Swiss grid', 'Bauhaus blue', '#f5f4ee'], ['Broadside press', 'Evening ink', '#1c1f24'],
      ['Split poster', 'Vermilion', '#151517'], ['Draft sheet', 'Blueprint', '#0f2942'],
      ['Zine cutout', 'Riso volt', '#121212'],
      ['Text thread', 'Night chat', '#0b141a'], ['Source code', 'Phosphor', '#020a04'],
      ['Ransom note', 'Club flyer', '#16161a'], ['Staircase', 'Night steps', '#0f1b2d'],
      ['Text wall', 'Klein', '#1b2cc1'], ['Spotlight line', 'Stage light', '#14110f'],
    ])('selects %s / %s in the card and export', (title, palette, background) => {
      const { container } = render(<Component poem={poem} author={author} onClose={() => {}} />)
      const card = screen.getByText(title).closest('[role="button"]')
      fireEvent.click(card)
      const swatch = within(card).getByRole('button', { name: `${title}: ${palette}` })
      fireEvent.click(swatch)
      expect(swatch).toHaveAttribute('aria-pressed', 'true')
      expect(card.firstElementChild).toHaveStyle({ background })
      const exportTitle = [...container.querySelectorAll('h1')].filter(el => el.textContent === poem.title).at(-1)
      expect(exportTitle).toBeTruthy()
      const exportRoot = CREATIVE_LAYOUTS.some(layout => layout.title === title)
        ? exportTitle.closest('[data-layout]').parentElement.parentElement
        : exportTitle.parentElement.parentElement
      expect(exportRoot).toHaveStyle({ backgroundColor: background })
      fireEvent.click(screen.getByText('Minimal').closest('[role="button"]'))
      fireEvent.click(card)
      expect(within(card).getAllByRole('button').filter(el => el.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
      expect(within(card).getAllByRole('button')[0]).toHaveAttribute('aria-pressed', 'true')
    })
  })
}

it.each(CREATIVE_LAYOUTS)('$title exports complete text, custom attribution, watermark and scales overflowing poems', ({ id }) => {
  const scrollHeight = jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(2400)
  const props = { poem, author, template: id, colors: getExportPalettes()[id][0], width: 1080, height: 1350, displayAuthor: 'Custom writer' }
  const { container, rerender } = render(<ExportNode {...props} />)
  // Some layouts split lines into bubbles/rows/cut-outs, so check every line made it into the artwork.
  const artwork = container.querySelector('[data-layout]')
  for (const line of poem.fullText.split('\n')) expect(artwork.textContent).toContain(line)
  expect(screen.getByText('— Custom writer')).toBeInTheDocument()
  expect(screen.getByText('https://verse.sno.center/avery')).toBeInTheDocument()
  expect(container.querySelector('[data-layout]').parentElement).toHaveStyle({ transform: 'scale(0.54)' })
  rerender(<ExportNode {...props} showAuthor={false} author={{ ...author, exportPreferences: { watermark: 'none' } }} />)
  expect(screen.queryByText('— Custom writer')).not.toBeInTheDocument()
  expect(screen.queryByText('https://verse.sno.center/avery')).not.toBeInTheDocument()
  scrollHeight.mockRestore()
})

it('keeps site view palettes responsive to the theme accent', () => {
  expect(getExportPalettes('rose').siteview[0].accent).toBe('hsl(348, 60%, 22%)')
  expect(getExportPalettes('invalid').siteview).toEqual(getExportPalettes('indigo').siteview)
})

describe('Layout customization options (hide title, bottom title, hide/edit layout text)', () => {
  it('can hide the title in both preview and exported artwork', () => {
    const { container } = render(<ExportPageClient poem={poem} author={author} />)
    expect([...container.querySelectorAll('h1')].some(el => el.textContent === poem.title)).toBe(true)

    fireEvent.click(screen.getByLabelText(/Show Title/i))

    expect([...container.querySelectorAll('h1')].some(el => el.textContent === poem.title)).toBe(false)
    expect(screen.queryByRole('group', { name: /Title position/i })).not.toBeInTheDocument()
  })

  it('supports placing the title at the bottom on any layout and defaults bottom-title layouts to Bottom', () => {
    const { container } = render(<ExportPageClient poem={poem} author={author} />)

    // Switch default Site view title to Bottom
    const bottomBtn = screen.getByRole('button', { name: /^Bottom$/i })
    fireEvent.click(bottomBtn)
    expect(bottomBtn).toHaveAttribute('aria-pressed', 'true')

    const exportHeading = [...container.querySelectorAll('h1')].at(-1)
    const exportBody = screen.getAllByText((_, el) => el.textContent === poem.fullText).at(-1)
    expect(exportBody.compareDocumentPosition(exportHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    // Selecting Gallery plaque automatically selects Bottom position
    fireEvent.click(screen.getByRole('button', { name: /^Top$/i }))
    fireEvent.click(screen.getByText('Gallery plaque').closest('[role="button"]'))
    expect(screen.getByRole('button', { name: /^Bottom$/i })).toHaveAttribute('aria-pressed', 'true')
  })

  it('allows editing, resetting, and hiding decorative words on layouts that have them', () => {
    render(<ExportPageClient poem={poem} author={author} />)

    // Select Botanical press (has default phrase "The poetry herbarium")
    fireEvent.click(screen.getByText('Botanical press').closest('[role="button"]'))

    const decorInput = screen.getByLabelText('Layout text')
    expect(decorInput).toHaveValue('The poetry herbarium')
    expect(screen.getAllByText('The poetry herbarium').length).toBeGreaterThan(0)

    // Edit decorative text
    fireEvent.change(decorInput, { target: { value: 'Winter Field Notes' } })
    expect(screen.getAllByText('Winter Field Notes').length).toBeGreaterThan(0)

    // Reset back to default
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(decorInput).toHaveValue('The poetry herbarium')

    // Hide decorative text
    fireEvent.click(screen.getByLabelText(/Show Layout Text/i))
    expect(screen.queryByText('The poetry herbarium')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Layout text')).not.toBeInTheDocument()
  })

  it('filters layouts by category pills including Title at Bottom and Fresh & Experimental', () => {
    render(<ExportPageClient poem={poem} author={author} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Title at Bottom' }))
    expect(screen.getByText('Gallery plaque')).toBeInTheDocument()
    expect(screen.getByText('Cinema frame')).toBeInTheDocument()
    expect(screen.getByText('Instant frame')).toBeInTheDocument()
    expect(screen.getByText('Poetic receipt')).toBeInTheDocument()
    expect(screen.queryByText('Swiss grid')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'All' }))
    expect(screen.getByText('Swiss grid')).toBeInTheDocument()
  })

  it('links back to Quick Share editor when exporting an editable anonymous share', () => {
    render(<ExportPageClient poem={{ ...poem, id: 'anon-1' }} author={author} canEditAnonShare />)
    const backLink = screen.getByRole('link', { name: /Back to edit piece/i })
    expect(backLink).toHaveAttribute('href', '/quick-share?id=anon-1')
  })
})
