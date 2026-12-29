export function ToolbarItem({ key, label, icon, iconColor = "currentColor", action }) {
  return (
    <div
      key={key}
      class="kef-wrap-tb-item"
      onMouseDown={(e) => action(e, key)}
      title={label}
    >
      <span
        class="kef-wrap-tb-icon"
        role="img"
        aria-label={label}
        style={{
          backgroundColor: iconColor,
          maskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(icon)}")`,
        }}
      />
    </div>
  )
}
