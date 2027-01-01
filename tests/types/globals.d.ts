/* What the site's scripts share, said once for TypeScript's checker. The site never loads this file. The shapes of the
   content itself (Service, Project, DesignPiece, Fact) are in content.js and answers.js, beside the content.

     npx -y -p typescript@5 tsc -p tests/types */

interface Window {
  SITE: Site & Partial<Answers> & { svcFacts?: boolean };   /* answers.js adds its lists to what content.js made; svcFacts says site.js has added an answer for each service */
  PAGE_KIT: { S: Window["SITE"]; $: (selector: string, inside?: ParentNode) => any; $$: (selector: string, inside?: ParentNode) => any[]; [helper: string]: any };   /* the shared helpers, listed at the end of site.js */
}

/* Every event the scripts listen for lands on an element, which the checker cannot know */
interface EventTarget extends Pick<HTMLElement, "closest" | "matches" | "getBoundingClientRect" | "scrollIntoView"> {}
interface Element { style: CSSStyleDeclaration; dataset: DOMStringMap; disabled?: boolean; }

/* Safari's older names for full screen */
interface HTMLElement { webkitRequestFullscreen?: () => void; }
interface Document { webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element; }
