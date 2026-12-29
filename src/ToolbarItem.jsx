export function ToolbarItem({ key, label, icon, iconColor, action }) {
  return (
    <div
      key={key}
      class="kef-wrap-tb-item"
      onMouseDown={(e) => action(e, key)}
      title={label}
    >
      <span class={iconColor ? "kef-wrap-tb-outline" : undefined}>
        <span
          class="kef-wrap-tb-icon"
          role="img"
          aria-label={label}
          style={{
            backgroundColor: iconColor || "currentColor",
            maskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(icon)}")`,
          }}
        />
      </span>
    </div>
  )
}
