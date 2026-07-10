// =============================================================================
// Mango9 self-hosted font pack — baked into the golden template.
//
// Importing each package here registers that family's @font-face once. The
// browser only DOWNLOADS a font file when a family is actually applied (via the
// --font-* tokens in app/globals.css or a font-family on an element), so loading
// the whole catalog here is cheap.
//
// HOW TO USE A FONT: set --font-sans / --font-display / --font-serif / --font-mono
// in app/globals.css to the exact family string listed in /.fonts.txt
// (e.g. "Playfair Display Variable", "Bangers", "Space Grotesk Variable").
//
// NEVER add Google Fonts, an `@import url(...)`, a <link> to fonts.googleapis.com,
// or next/font — every family is already here and 100% offline.
// =============================================================================

/* ---- Variable families (one file, all weights) ---- */
import '@fontsource-variable/inter'
import '@fontsource-variable/roboto'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/open-sans'
import '@fontsource-variable/nunito'
import '@fontsource-variable/raleway'
import '@fontsource-variable/work-sans'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import '@fontsource-variable/sora'
import '@fontsource-variable/figtree'
import '@fontsource-variable/rubik'
import '@fontsource-variable/mulish'
import '@fontsource-variable/karla'
import '@fontsource-variable/jost'
import '@fontsource-variable/outfit'
import '@fontsource-variable/oswald'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/darker-grotesque'
import '@fontsource-variable/noto-sans'
import '@fontsource-variable/geist'
import '@fontsource-variable/google-sans'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/merriweather'
import '@fontsource-variable/lora'
import '@fontsource-variable/cormorant'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/libre-baskerville'
import '@fontsource-variable/stix-two-text'
import '@fontsource-variable/noto-serif-display'
import '@fontsource-variable/gelasio'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/fira-code'
import '@fontsource-variable/source-code-pro'
import '@fontsource-variable/inconsolata'
import '@fontsource-variable/overpass-mono'
import '@fontsource-variable/caveat'
import '@fontsource-variable/dancing-script'

/* ---- Static families (display / handwriting / single-weight) ---- */
import '@fontsource/poppins'
import '@fontsource/lato'
import '@fontsource/ubuntu'
import '@fontsource/chakra-petch'
import '@fontsource/archivo-black'
import '@fontsource/bebas-neue'
import '@fontsource/abril-fatface'
import '@fontsource/dm-serif-display'
import '@fontsource/ibm-plex-serif'
import '@fontsource/cossette-texte'
import '@fontsource/audiowide'
import '@fontsource/bangers'
import '@fontsource/limelight'
import '@fontsource/fascinate'
import '@fontsource/germania-one'
import '@fontsource/new-rocker'
import '@fontsource/macondo'
import '@fontsource/delius-swash-caps'
import '@fontsource/delicious-handrawn'
import '@fontsource/pacifico'
import '@fontsource/press-start-2p'
import '@fontsource/silkscreen'
import '@fontsource/vt323'
import '@fontsource/ibm-plex-mono'
import '@fontsource/space-mono'
import '@fontsource/ubuntu-mono'
import '@fontsource/pt-mono'
import '@fontsource/anonymous-pro'
