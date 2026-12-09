import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import "@testing-library/jest-dom"
import QuickSharePage from "../app/quick-share/page"
import { signAnonShareIds, verifyAnonShareIds, addAnonShareId } from "../lib/anonShareAuth"

const mockPush = jest.fn()
const mockReplace = jest.fn()
const mockRefresh = jest.fn()
let mockQueryId = null

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, refresh: mockRefresh }),
  useSearchParams: () => ({ get: (key) => (key === "id" ? mockQueryId : null) }),
}))

const mockSaveQuickShare = jest.fn()
const mockGetEditableAnonShare = jest.fn()

jest.mock("@/app/actions/poems", () => ({
  getEditableAnonShare: (...args) => mockGetEditableAnonShare(...args),
}))

// Saving goes through /api/quick-share (not a Server Action) so router.push keeps a
// real history entry; see app/api/quick-share/route.js.
jest.mock("@/lib/quickShareClient", () => ({
  saveQuickShare: (...args) => mockSaveQuickShare(...args),
}))

describe("anonShareAuth cookie signing", () => {
  it("signs and verifies tracked poem IDs", () => {
    const signed = signAnonShareIds(["poem-1", "poem-2"])
    expect(verifyAnonShareIds(signed)).toEqual(["poem-1", "poem-2"])
  })

  it("rejects tampered or malformed cookie values", () => {
    const signed = signAnonShareIds(["poem-1"])
    expect(verifyAnonShareIds(`${signed}tampered`)).toEqual([])
    expect(verifyAnonShareIds("not-a-valid-token")).toEqual([])
    expect(verifyAnonShareIds("")).toEqual([])
  })

  it("deduplicates and caps tracked IDs", () => {
    let ids = []
    for (let i = 1; i <= 25; i++) {
      ids = addAnonShareId(ids, `poem-${i}`)
    }
    ids = addAnonShareId(ids, "poem-10")
    expect(ids).toHaveLength(20)
    expect(ids[ids.length - 1]).toBe("poem-10")
    expect(ids.filter(id => id === "poem-10")).toHaveLength(1)
  })
})

describe("QuickSharePage draft persistence and deduplication", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockQueryId = null
    window.sessionStorage.clear()
  })

  it("saves draft and updates the same poem when navigating back instead of creating a duplicate", async () => {
    mockSaveQuickShare
      .mockResolvedValueOnce({ poemId: "poem-abc", updated: false })
      .mockResolvedValueOnce({ poemId: "poem-abc", updated: true })

    const { unmount } = render(<QuickSharePage />)

    fireEvent.change(screen.getByPlaceholderText("E.g., Whispers of the Wind"), {
      target: { value: "Blest be the tie" },
    })
    fireEvent.change(screen.getByPlaceholderText("Write your poem here..."), {
      target: { value: "We share our mutual woes" },
    })
    fireEvent.change(screen.getByPlaceholderText("E.g., Jane Doe"), {
      target: { value: "John Fawcett" },
    })

    fireEvent.click(screen.getByRole("button", { name: /Continue to Layouts/i }))

    await waitFor(() => {
      expect(mockSaveQuickShare).toHaveBeenCalledWith({
        poemId: null,
        title: "Blest be the tie",
        fullText: "We share our mutual woes",
        customAuthorName: "John Fawcett",
      })
      expect(mockPush).toHaveBeenCalledWith("/export/poem-abc?template=siteview")
    })

    // Simulate navigating back to /quick-share (component remounts)
    unmount()
    render(<QuickSharePage />)

    await waitFor(() => {
      expect(screen.getByDisplayValue("Blest be the tie")).toBeInTheDocument()
      expect(screen.getByDisplayValue("We share our mutual woes")).toBeInTheDocument()
      expect(screen.getByDisplayValue("John Fawcett")).toBeInTheDocument()
    })

    expect(screen.getByText(/changes update the same layout without duplicates/i)).toBeInTheDocument()

    // Edit title and re-submit
    fireEvent.change(screen.getByDisplayValue("Blest be the tie"), {
      target: { value: "Blest Be The Tie" },
    })
    fireEvent.click(screen.getByRole("button", { name: /Update & Continue to Layouts/i }))

    await waitFor(() => {
      expect(mockSaveQuickShare).toHaveBeenLastCalledWith({
        poemId: "poem-abc",
        title: "Blest Be The Tie",
        fullText: "We share our mutual woes",
        customAuthorName: "John Fawcett",
      })
      expect(mockSaveQuickShare).toHaveBeenCalledTimes(2)
      expect(mockPush).toHaveBeenLastCalledWith("/export/poem-abc?template=siteview")
    })
  })

  it("hydrates an editable piece from query param ?id=<poemId>", async () => {
    mockQueryId = "poem-xyz"
    mockGetEditableAnonShare.mockResolvedValue({
      poem: {
        id: "poem-xyz",
        title: "Existing Title",
        fullText: "Line one\nLine two",
        customAuthorName: "Poet",
      },
    })

    render(<QuickSharePage />)

    await waitFor(() => {
      expect(screen.getByLabelText("Title")).toHaveValue("Existing Title")
      expect(screen.getByLabelText("Poem Body")).toHaveValue("Line one\nLine two")
      expect(screen.getByLabelText("Author Name (Optional)")).toHaveValue("Poet")
    })
  })

  it("allows starting a brand new piece to clear the existing draft", async () => {
    window.sessionStorage.setItem(
      "verse_quick_share_draft",
      JSON.stringify({
        poemId: "poem-old",
        title: "Old Title",
        content: "Old content",
        authorName: "Author",
      })
    )
    mockSaveQuickShare.mockResolvedValue({ poemId: "poem-new", updated: false })

    render(<QuickSharePage />)

    await waitFor(() => {
      expect(screen.getByDisplayValue("Old Title")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: /Start new piece/i }))

    expect(screen.getByPlaceholderText("E.g., Whispers of the Wind")).toHaveValue("")
    expect(screen.getByPlaceholderText("Write your poem here...")).toHaveValue("")
    expect(screen.queryByText(/changes update the same layout/i)).not.toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText("E.g., Whispers of the Wind"), {
      target: { value: "Brand New" },
    })
    fireEvent.change(screen.getByPlaceholderText("Write your poem here..."), {
      target: { value: "Fresh verse" },
    })
    fireEvent.click(screen.getByRole("button", { name: /Continue to Layouts/i }))

    await waitFor(() => {
      expect(mockSaveQuickShare).toHaveBeenCalledTimes(1)
      expect(mockSaveQuickShare).toHaveBeenCalledWith(expect.objectContaining({ poemId: null, title: "Brand New" }))
    })
  })

  it("keeps the text on screen and shows an error when saving fails", async () => {
    mockSaveQuickShare.mockResolvedValue({ error: "Could not save your piece." })

    render(<QuickSharePage />)
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Kept" } })
    fireEvent.change(screen.getByLabelText("Poem Body"), { target: { value: "Still here" } })
    fireEvent.click(screen.getByRole("button", { name: /Continue to Layouts/i }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your piece.")
    expect(mockPush).not.toHaveBeenCalled()
    expect(screen.getByLabelText("Title")).toHaveValue("Kept")
    expect(screen.getByLabelText("Poem Body")).toHaveValue("Still here")
    expect(screen.getByRole("button", { name: /Continue to Layouts/i })).not.toBeDisabled()
  })
})
