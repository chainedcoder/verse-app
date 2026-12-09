"use client"

import { useState, useEffect, useRef } from "react"
import { getAccent } from "@/lib/theme"
import { toJpeg, toSvg } from "html-to-image"
import { jsPDF } from "jspdf"
import { downloadDataUrl } from "@/lib/downloadFile"
import { ExportNode, SIZE_PRESETS } from "./ExportEngine"
import { EXPORT_FONT_EMBED_CSS, getExportPalettes, getLayoutMeta } from "@/lib/exportLayouts"
import ExportTemplateList from "./ExportTemplateList"
import ExportCustomizePanel from "./ExportCustomizePanel"

export default function ExportModal({ poem, author, onClose }) {
  const [selectedTemplate, setSelectedTemplate] = useState("siteview")
  const [colorIndex, setColorIndex] = useState(0)

  const [selectedSizeId, setSelectedSizeId] = useState("portrait")
  const defaultSize = SIZE_PRESETS.find(s => s.id === "portrait")
  const [customWidth, setCustomWidth] = useState(defaultSize.w.toString())

  const [isExporting, setIsExporting] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [, setTick] = useState(0)

  const [customAuthor, setCustomAuthor] = useState(poem?.customAuthorName || author?.name || "Anonymous")
  const [showAuthor, setShowAuthor] = useState(true)
  const [showTitle, setShowTitle] = useState(true)
  const [titlePosition, setTitlePosition] = useState("top")
  const [showDecorText, setShowDecorText] = useState(true)
  const [customDecorTexts, setCustomDecorTexts] = useState({})

  const exportContainerRef = useRef(null)

  useEffect(() => {
    const handleThemeChange = () => setTick(t => t + 1)
    window.addEventListener("themechange", handleThemeChange)
    window.addEventListener("accentchange", handleThemeChange)
    return () => {
      window.removeEventListener("themechange", handleThemeChange)
      window.removeEventListener("accentchange", handleThemeChange)
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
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
    <div
      className="export-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Export "${poem.title}"`}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      data-testid="export-modal"
    >
      <div className="export-modal-panel">
        <div className="export-modal-header">
          <div>
            <h2 className="export-modal-title">Download poem</h2>
            <p className="export-modal-subtitle">Choose a style and size to export</p>
          </div>
          <button
            className="export-modal-close"
            onClick={onClose}
            aria-label="Close export modal"
          >
            <i className="ti ti-x" aria-hidden="true" />
          </button>
        </div>

        <div className="export-modal-body">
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
            cardWidth={220}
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
            compact
          />
        </div>

        <div className="export-modal-footer" style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "8px" }}>
          <button className="btn btn-ghost" onClick={handlePreview} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <i className="ti ti-eye" style={{ fontSize: "14px" }} aria-hidden="true" /> Preview
          </button>
          <button className="btn btn-primary" onClick={() => handleDownloadFormat("jpeg")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <i className="ti ti-photo" style={{ fontSize: "14px" }} aria-hidden="true" /> JPEG
          </button>
          <button className="btn btn-primary" onClick={() => handleDownloadFormat("svg")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <i className="ti ti-vector" style={{ fontSize: "14px" }} aria-hidden="true" /> SVG
          </button>
          <button className="btn btn-secondary" onClick={() => handleDownloadFormat("pdf")} disabled={isExporting} style={{ display: "flex", alignItems: "center", gap: "6px", backgroundColor: "var(--bg-base)" }}>
            <i className="ti ti-file-text" style={{ fontSize: "14px" }} aria-hidden="true" /> PDF
          </button>
        </div>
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
            zIndex: 10001, padding: "40px", cursor: "zoom-out",
          }}
        >
          <div style={{ position: "relative", maxHeight: "100%", maxWidth: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <img
              src={previewImage}
              alt="Poem preview"
              style={{ maxHeight: "90vh", maxWidth: "90vw", objectFit: "contain", borderRadius: "8px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", cursor: "default" }}
              onClick={e => e.stopPropagation()}
            />
            <button
              onClick={() => setPreviewImage(null)}
              style={{ position: "absolute", top: "-40px", right: "-40px", background: "none", border: "none", color: "white", fontSize: "32px", cursor: "pointer", opacity: 0.8 }}
              onMouseEnter={e => e.currentTarget.style.opacity = "1"}
              onMouseLeave={e => e.currentTarget.style.opacity = "0.8"}
              aria-label="Close preview"
            >
              <i className="ti ti-x" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
