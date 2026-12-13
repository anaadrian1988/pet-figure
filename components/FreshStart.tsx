"use client";

/**
 * A refresh starts the page again from the top: browsers otherwise return to the old scroll position, or to the
 * `#section` in the address. The page asks for this as it closes, so the next one is at the top from its first
 * frame and the hero's entrance plays smoothly. As a fallback, any scroll the visitor didn't make while a refreshed
 * page loads is undone. Normal behaviour returns with their first touch, wheel, click or key, or once the page has
 * settled, so Back and forward inside the site still return to where they were.
 */
const SCRIPT = `(function(){
addEventListener("pagehide",function(){history.scrollRestoration="manual"});
addEventListener("pageshow",function(e){if(e.persisted)history.scrollRestoration="auto"});
var n=performance.getEntriesByType("navigation")[0],reload=n&&n.type==="reload";
if(reload&&location.hash)history.replaceState(history.state,"",location.pathname+location.search);
var ends=["wheel","touchstart","pointerdown","keydown"];
function top(){if(scrollY)scrollTo({top:0,behavior:"instant"})}
function end(){history.scrollRestoration="auto";removeEventListener("scroll",top);ends.forEach(function(e){removeEventListener(e,end,true)})}
if(reload)addEventListener("scroll",top);
ends.forEach(function(e){addEventListener(e,end,{capture:true,passive:true})});
addEventListener("load",function(){if(reload)top();setTimeout(end,1000)});
})()`;

export default function FreshStart() {
  // Only the server's copy should run; the other type keeps React from warning about it in the browser (see Next's
  // "preventing flash before hydration" guide).
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
