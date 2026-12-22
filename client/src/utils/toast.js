import Swal from "sweetalert2";

// One toast style for the whole app: a small paper card in the top-right
// corner with a drawn icon, no page dimming. Styles live in index.css (.eg-toast).
const RING = "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0";
const ICONS = {
  success: `${RING} M8 12.4l2.7 2.7L16.2 9.4`,
  error: `${RING} M9.2 9.2l5.6 5.6 M14.8 9.2l-5.6 5.6`,
  warning: `${RING} M12 7.5v5.5 M12 16.4v.1`,
  info: `${RING} M12 11v5.5 M12 7.6v.1`,
};

const iconSvg = (type) =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[type] || ICONS.info}"/></svg>`;

/**
 * showToast("Saved")                       → success
 * showToast("Couldn't save", "error")
 * showToast("Ali marked Absent", "info", { timer: 1800 })  // title is plain text
 */
export function showToast(title, icon = "success", options = {}) {
  return Swal.fire({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
    icon,
    iconHtml: iconSvg(icon),
    titleText: title, // plain text: names from the database are never parsed as HTML
    customClass: { popup: `eg-toast eg-toast--${icon}`, icon: "eg-toast__icon", title: "eg-toast__title" },
    didOpen: (el) => {
      el.addEventListener("mouseenter", Swal.stopTimer);
      el.addEventListener("mouseleave", Swal.resumeTimer);
    },
    ...options,
  });
}

export default showToast;
