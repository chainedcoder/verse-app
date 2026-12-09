"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { getAccent } from "@/lib/theme"
import { toJpeg, toSvg } from "html-to-image"
import { jsPDF } from "jspdf"
import { downloadDataUrl } from "@/lib/downloadFile"
import { ExportNode, SIZE_PRESETS } from "./ExportEngine"
import { EXPORT_FONT_EMBED_CSS, getExportPalettes, getLayoutMeta } from "@/lib/exportLayouts"
import ExportTemplateList from "./ExportTemplateList"
import ExportCustomizePanel from "./ExportCustomizePanel"

export default function ExportPageClient({ poem, author, canEditAnonShare = false, canEditPoem = false }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const initialTemplate = searchParams.get("template") || "siteview"
  const initialMeta = getLayoutMeta(initialTemplate)

  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate)
  const [colorIndex, setColorIndex] = useState(0)

  const [selectedSizeId, setSelectedSizeId] = useState(initialTemplate === "story" ? "story" : "portrait")
  const defaultSize = SIZE_PRESETS.find(s => s.id === (initialTemplate === "story" ? "story" : "portrait"))
  const [customWidth, setCustomWidth] = useState(defaultSize.w.toString())

  const [isExporting, setIsExporting] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)

  const [customAuthor, setCustomAuthor] = useState(poem?.customAuthorName || author?.name || "Anonymous")
  const [showAuthor, setShowAuthor] = useState(true)
  const [showTitle, setShowTitle] = useState(true)
  const [titlePosition, setTitlePosition] = useState(initialMeta.defaultTitlePosition || "top")
  const [showDecorText, setShowDecorText] = useState(true)
  const [customDecorTexts, setCustomDecorTexts] = useState({})

  const exportContainerRef = useRef(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    const handleThemeChange = () => setTick(t => t + 1)
    window.addEventListener("themechange", handleThemeChange)
    window.addEventListener("accentchange", handleThemeChange)
    return () => {
      window.removeEventListener("themechange", handleThemeChange)
      window.removeEventListener("accentchange", handleThemeChange)
    }
  }, [])

  const templateColors = getExportPalettes(getAccent())
  const currentPalettes = templateColors[selectedTemplate] || templateColors.siteview
  const currentColors = currentPalettes[colorIndex] || currentPalettes[0]
  const activeMeta = getLayoutMeta(selectedTemplate)
  const hasDecorText = Boolean(activeMeta.defaultDecorText)
  const currentDecorText = customDecorTexts[selectedTemplate] !== undefined
    ? customDecorTexts[selectedTemplate]
    : (activeMeta.defaultDecorText || "")

  const numericWidth = parseInt(customWidth, 10) || 1080

  let numericHeight = null
  if (selectedTemplate === "story" || selectedSizeId === "story" || selectedSizeId === "mobile") {
    numericHeight = Math.round(numericWidth * (16 / 9))
  } else if (selectedSizeId === "square") {
    numericHeight = numericWidth
  } else if (selectedSizeId === "portrait") {
    numericHeight = Math.round(numericWidth * (5 / 4))
  } else if (selectedSizeId === "tablet") {
    numericHeight = Math.round(numericWidth * (4 / 3))
  }

  const handleTemplateSelect = (tmpl) => {
    if (tmpl === selectedTemplate) return
    setSelectedTemplate(tmpl)
    setColorIndex(0)
    const nextMeta = getLayoutMeta(tmpl)
    setTitlePosition(nextMeta.defaultTitlePosition || "top")
    if (tmpl === "story") {
      setSelectedSizeId("story")
      setCustomWidth(SIZE_PRESETS.find(s => s.id === "story").w.toString())
    }
  }

  const handleSizePresetSelect = (presetId) => {
    setSelectedSizeId(presetId)
    const preset = SIZE_PRESETS.find(s => s.id === presetId)
    if (preset) {
      setCustomWidth(preset.w.toString())
    }
  }

  const handleDecorTextChange = (val) => {
    setCustomDecorTexts(prev => ({ ...prev, [selectedTemplate]: val }))
  }

  const handleDecorTextReset = () => {
    setCustomDecorTexts(prev => {
      const next = { ...prev }
      delete next[selectedTemplate]
      return next
    })
  }

  const getExportNode = () => exportContainerRef.current

  const handlePreview = async () => {
    const node = getExportNode()
    if (!node) return
    try {
      const dataUrl = await toJpeg(node, {
        quality: 0.95,
        backgroundColor: currentColors.bg,
        fontEmbedCSS: EXPORT_FONT_EMBED_CSS,
      })
      setPreviewImage(dataUrl)
    } catch (err) {
      console.error("Failed to generate preview", err)
    }
  }

  const handleDownloadFormat = async (format) => {
    const node = getExportNode()
    if (!node) return

    setIsExporting(true)
    try {
      const fileName = `verse-${poem.id}-${selectedTemplate}`

      if (format === "jpeg") {
        const dataUrl = await toJpeg(node, {
          quality: 1,
          backgroundColor: currentColors.bg,
          fontEmbedCSS: EXPORT_FONT_EMBED_CSS,
        })
        downloadDataUrl(dataUrl, `${fileName}.jpg`)
      } else if (format === "svg") {
        const dataUrl = await toSvg(node, {
          backgroundColor: currentColors.bg,
          fontEmbedCSS: EXPORT_FONT_EMBED_CSS,
        })
        downloadDataUrl(dataUrl, `${fileName}.svg`)
      } else if (format === "pdf") {
        const dataUrl = await toJpeg(node, {
          quality: 1,
          backgroundColor: currentColors.bg,
          fontEmbedCSS: EXPORT_FONT_EMBED_CSS,
        })
        const pdf = new jsPDF({
          orientation: numericWidth > (numericHeight || numericWidth) ? "landscape" : "portrait",
          unit: "px",
          format: [numericWidth, numericHeight || numericWidth]
        })
        pdf.addImage(dataUrl, "JPEG", 0, 0, numericWidth, numericHeight || numericWidth)
        pdf.save(`${fileName}.pdf`)
      }
    } catch (err) {
      console.error("Export failed", err)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="page-container" style={{ padding: "32px 24px" }}>
      <div className="export-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
          {canEditAnonShare ? (
            <Link href={`/quick-share?id=${poem.id}`} className="poem-viewer-back">
              <i className="ti ti-arrow-left" style={{ fontSize: "18px" }} aria-hidden="true"></i>
              <span>Back to edit piece</span>
            </Link>
          ) : (
            <button className="poem-viewer-back" onClick={() => router.back()}>
              <i className="ti ti-arrow-left" style={{ fontSize: "18px" }} aria-hidden="true"></i>
              <span>Back to poem</span>
            </button>
          )}

          {canEditPoem && (
            <Link href={`/edit/${poem.id}`} className="btn btn-ghost btn-sm">
              <i className="ti ti-edit" style={{ fontSize: "14px" }} aria-hidden="true"></i>
              <span>Edit poem</span>
            </Link>
          )}
        </div>
        <h2 style={{ fontSize: "18px", fontWeight: "500", margin: "0 0 4px", fontFamily: "'Inter',sans-serif" }}>
          Choose a layout for "{poem.title}"
        </h2>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "0" }}>
          Pick a style, customize title &amp; text, and export your artwork
        </p>
      </div>

      <ExportTemplateList
        poem={poem}
        templateColors={templateColors}
        selectedTemplate={selectedTemplate}
        colorIndex={colorIndex}
        onSelectTemplate={handleTemplateSelect}
        onSelectColor={setColorIndex}
        showAuthor={showAuthor}
        displayAuthor={customAuthor}
        showTitle={showTitle}
        titlePosition={titlePosition}
        showDecorText={showDecorText}
        customDecorTexts={customDecorTexts}
        cardWidth={280}
      />

      <ExportCustomizePanel
        showTitle={showTitle}
        onToggleTitle={setShowTitle}
        titlePosition={titlePosition}
        onChangeTitlePosition={setTitlePosition}
        hasDecorText={hasDecorText}
        showDecorText={showDecorText}
        onToggleDecorText={setShowDecorText}
        decorText={currentDecorText}
        defaultDecorText={activeMeta.defaultDecorText || ""}
        onChangeDecorText={handleDecorTextChange}
        onResetDecorText={handleDecorTextReset}
        showAuthor={showAuthor}
        onToggleAuthor={setShowAuthor}
        customAuthor={customAuthor}
        onChangeCustomAuthor={setCustomAuthor}
        selectedSizeId={selectedSizeId}
        onSelectSizePreset={handleSizePresetSelect}
        customWidth={customWidth}
        onChangeCustomWidth={(val) => {
          setCustomWidth(val)
          setSelectedSizeId("custom")
        }}
      />

      <div className="export-actions" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px", marginTop: "24px" }}>
        <button className="btn btn-ghost" onClick={handlePreview} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <i className="ti ti-eye" style={{ fontSize: "14px" }} aria-hidden="true"></i> Preview
        </button>
        <button className="btn btn-primary" onClick={() => handleDownloadFormat("jpeg")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <i className="ti ti-photo" style={{ fontSize: "14px" }} aria-hidden="true"></i> JPEG
        </button>
        <button className="btn btn-primary" onClick={() => handleDownloadFormat("svg")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <i className="ti ti-vector" style={{ fontSize: "14px" }} aria-hidden="true"></i> SVG
        </button>
        <button className="btn btn-secondary" onClick={() => handleDownloadFormat("pdf")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px", backgroundColor: "var(--bg-elevated)" }}>
          <i className="ti ti-file-text" style={{ fontSize: "14px" }} aria-hidden="true"></i> PDF
        </button>
      </div>

      {/* Hidden container for rendering exact DOM to image */}
      <div style={{ position: "fixed", top: "-10000px", left: "-10000px", zIndex: -1 }}>
        <div ref={exportContainerRef}>
          <ExportNode
            poem={poem}
            author={author}
            template={selectedTemplate}
            colors={currentColors}
            width={numericWidth}
            height={numericHeight}
            showAuthor={showAuthor}
            displayAuthor={customAuthor}
            showTitle={showTitle}
            titlePosition={titlePosition}
            showDecorText={showDecorText}
            decorText={currentDecorText}
          />
        </div>
      </div>

      {previewImage && (
        <div
          className="preview-modal"
          onClick={() => setPreviewImage(null)}
          style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.85)", display: "flex",
            justifyContent: "center", alignItems: "center",
            zIndex: 10001, padding: "40px", cursor: "zoom-out"
          }}
        >
          <div style={{ position: "relative", maxHeight: "100%", maxWidth: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <img
              src={previewImage}
              alt="Poem preview"
              style={{ maxHeight: "90vh", maxWidth: "90vw", objectFit: "contain", borderRadius: "8px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", cursor: "default" }}
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setPreviewImage(null)}
              aria-label="Close preview"
              style={{
                position: "absolute", top: "-40px", right: "-40px",
                background: "none", border: "none", color: "white",
                fontSize: "32px", cursor: "pointer", opacity: 0.8
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "1"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "0.8"}
            >
              <i className="ti ti-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
