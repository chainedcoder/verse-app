"use client"

import { SIZE_PRESETS } from "./ExportEngine"
import styles from "./ExportControls.module.css"

export default function ExportCustomizePanel({
  showTitle,
  onToggleTitle,
  titlePosition,
  onChangeTitlePosition,
  hasDecorText,
  showDecorText,
  onToggleDecorText,
  decorText,
  defaultDecorText,
  onChangeDecorText,
  onResetDecorText,
  showAuthor,
  onToggleAuthor,
  customAuthor,
  onChangeCustomAuthor,
  selectedSizeId,
  onSelectSizePreset,
  customWidth,
  onChangeCustomWidth,
  compact = false,
}) {
  const isDecorCustomized = hasDecorText && decorText !== defaultDecorText

  return (
    <div className={`${styles.panel} ${compact ? styles.panelCompact : ""}`}>
      {/* Title & Layout Text */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Title &amp; Layout Text</h3>
        <div className={styles.controlRow}>
          <label className={styles.toggleLabel}>
            <input
              type="checkbox"
              className={styles.switchInput}
              checked={showTitle}
              onChange={(e) => onToggleTitle(e.target.checked)}
            />
            Show Title
          </label>

          {showTitle && (
            <div className={styles.segmented} role="group" aria-label="Title position">
              <button
                type="button"
                className={`${styles.segmentBtn} ${titlePosition === "top" ? styles.segmentBtnActive : ""}`}
                aria-pressed={titlePosition === "top"}
                onClick={() => onChangeTitlePosition("top")}
              >
                <i className="ti ti-layout-align-top" aria-hidden="true"></i>
                Top
              </button>
              <button
                type="button"
                className={`${styles.segmentBtn} ${titlePosition === "bottom" ? styles.segmentBtnActive : ""}`}
                aria-pressed={titlePosition === "bottom"}
                onClick={() => onChangeTitlePosition("bottom")}
              >
                <i className="ti ti-layout-align-bottom" aria-hidden="true"></i>
                Bottom
              </button>
            </div>
          )}
        </div>

        {hasDecorText && (
          <div className={styles.controlRow}>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                className={styles.switchInput}
                checked={showDecorText}
                onChange={(e) => onToggleDecorText(e.target.checked)}
              />
              Show Layout Text
            </label>

            {showDecorText && (
              <>
                <input
                  type="text"
                  value={decorText}
                  onChange={(e) => onChangeDecorText(e.target.value)}
                  className={styles.textInput}
                  aria-label="Layout text"
                  placeholder={defaultDecorText || "Layout caption..."}
                  maxLength={80}
                />
                {isDecorCustomized && (
                  <button
                    type="button"
                    className={styles.resetBtn}
                    onClick={onResetDecorText}
                  >
                    Reset
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <hr className={styles.divider} />

      {/* Attribution */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Attribution</h3>
        <div className={styles.controlRow}>
          <label className={styles.toggleLabel}>
            <input
              type="checkbox"
              className={styles.switchInput}
              checked={showAuthor}
              onChange={(e) => onToggleAuthor(e.target.checked)}
            />
            Show Author
          </label>

          {showAuthor && (
            <input
              type="text"
              value={customAuthor}
              onChange={(e) => onChangeCustomAuthor(e.target.value)}
              className={styles.textInput}
              aria-label="Author name"
              placeholder="Author name"
            />
          )}
        </div>
      </div>

      <hr className={styles.divider} />

      {/* Dimensions */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Dimensions / Viewport (px)</h3>
        <div className={styles.presetRow}>
          {SIZE_PRESETS.map(preset => (
            <button
              type="button"
              key={preset.id}
              onClick={() => onSelectSizePreset(preset.id)}
              className={`btn ${selectedSizeId === preset.id ? "btn-primary" : "btn-ghost"}`}
              style={{ fontSize: compact ? "12px" : "13px", padding: compact ? "6px 10px" : "6px 12px", minHeight: compact ? "28px" : "32px" }}
            >
              {preset.name}
            </button>
          ))}
        </div>
        <div className={styles.controlRow}>
          <label htmlFor={compact ? "modal-export-width" : "page-export-width"} className={styles.inlineLabel}>Width:</label>
          <input
            id={compact ? "modal-export-width" : "page-export-width"}
            type="number"
            value={customWidth}
            onChange={(e) => onChangeCustomWidth(e.target.value)}
            className={styles.widthInput}
          />
          <span className={styles.unitSuffix}>px</span>
        </div>
      </div>
    </div>
  )
}
