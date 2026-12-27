"use client";

/**
 * The menu button is visible before the page's code has loaded, and a click in that gap would be lost.
 * This small script opens or closes the menu until the header takes over (see HeaderView).
 */
const SCRIPT = `document.addEventListener("click",function(e){
var b=e.target.closest&&e.target.closest(".nav-toggle");
if(!b||b.dataset.ready)return;
e.stopImmediatePropagation();
var bar=b.closest(".site-bar"),open=String(b.getAttribute("aria-expanded")!=="true");
b.setAttribute("aria-expanded",open);
b.setAttribute("aria-label",open==="true"?"Close menu":"Open menu");
bar.querySelector(".nav-panel").dataset.open=open;
bar.previousElementSibling.dataset.open=open;
},true)`;

export default function EarlyMenu() {
  // Only the server's copy runs, as in FreshStart.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
