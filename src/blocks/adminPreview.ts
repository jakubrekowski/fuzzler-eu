import type { Block } from 'payload'

type Preview = {
  label: string
  body: string
  /** Archive blocks are drawn on cardboard, so they stand out from the site's own blocks. */
  ground?: 'cardboard'
}

const previews: Record<string, Preview> = {
  cta: {
    label: 'CALL TO ACTION',
    body: '<rect x="28" y="34" width="152" height="15" rx="3" fill="#f8f4ec"/><rect x="28" y="58" width="104" height="7" rx="3" fill="#b8b0a5"/><rect x="28" y="91" width="64" height="20" rx="10" fill="#f37b35"/><rect x="101" y="91" width="64" height="20" rx="10" fill="#4e7459"/>',
  },
  eventBanner: {
    label: 'EVENT BANNER',
    body: '<path d="M0 25h240v43H0z" fill="#f37b35"/><circle cx="43" cy="46" r="13" fill="#1c1b1a"/><rect x="67" y="36" width="101" height="9" rx="3" fill="#1c1b1a"/><rect x="67" y="52" width="62" height="6" rx="3" fill="#75351a"/><path d="M197 37l18 9-18 9z" fill="#1c1b1a"/>',
  },
  crewList: {
    label: 'CREW LIST',
    body: '<rect x="28" y="32" width="84" height="11" rx="3" fill="#f8f4ec"/><g fill="#d4a76c"><circle cx="54" cy="80" r="19"/><circle cx="120" cy="80" r="19"/><circle cx="186" cy="80" r="19"/></g><g fill="#f8f4ec"><rect x="34" y="105" width="40" height="6" rx="3"/><rect x="100" y="105" width="40" height="6" rx="3"/><rect x="166" y="105" width="40" height="6" rx="3"/></g>',
  },
  recommendations: {
    label: 'RECOMMENDATIONS',
    body: '<rect x="28" y="31" width="121" height="11" rx="3" fill="#f8f4ec"/><g fill="#486b54"><rect x="28" y="58" width="55" height="55" rx="5"/><rect x="93" y="58" width="55" height="55" rx="5"/><rect x="158" y="58" width="55" height="55" rx="5"/></g><g fill="#e7dbcc"><circle cx="55" cy="82" r="12"/><circle cx="120" cy="82" r="12"/><circle cx="185" cy="82" r="12"/></g>',
  },
  content: {
    label: 'CONTENT',
    body: '<rect x="28" y="29" width="112" height="11" rx="3" fill="#f8f4ec"/><rect x="28" y="52" width="179" height="6" rx="3" fill="#b8b0a5"/><rect x="28" y="64" width="164" height="6" rx="3" fill="#b8b0a5"/><rect x="28" y="76" width="184" height="6" rx="3" fill="#b8b0a5"/><rect x="28" y="97" width="88" height="6" rx="3" fill="#b8b0a5"/>',
  },
  mediaBlock: {
    label: 'MEDIA',
    body: '<rect x="28" y="28" width="184" height="87" rx="5" fill="#5d7895"/><circle cx="94" cy="72" r="22" fill="#8bb1b8"/><path d="M28 105l48-39 35 26 30-20 71 33v10H28z" fill="#314554"/><path d="M112 60l19 12-19 12z" fill="#f8f4ec"/>',
  },
  gallery: {
    label: 'GALLERY',
    body: '<g fill="#5d7895"><rect x="28" y="42" width="55" height="70" rx="5"/><rect x="92" y="42" width="55" height="70" rx="5"/><rect x="156" y="42" width="55" height="70" rx="5"/></g><g fill="#8bb1b8"><circle cx="52" cy="65" r="10"/><circle cx="116" cy="65" r="10"/><circle cx="180" cy="65" r="10"/></g><path d="M28 98l18-18 14 12 11-9 12 15v14H28zM92 98l18-18 14 12 11-9 12 15v14H92zM156 98l18-18 14 12 11-9 12 15v14H156z" fill="#314554"/>',
  },
  archive: {
    label: 'ARCHIVE',
    body: '<rect x="28" y="29" width="92" height="11" rx="3" fill="#f8f4ec"/><g fill="#c9b8a3"><rect x="28" y="55" width="55" height="60" rx="4"/><rect x="93" y="55" width="55" height="60" rx="4"/><rect x="158" y="55" width="55" height="60" rx="4"/></g><g fill="#5e5147"><rect x="35" y="94" width="40" height="6" rx="2"/><rect x="100" y="94" width="40" height="6" rx="2"/><rect x="165" y="94" width="40" height="6" rx="2"/></g>',
  },
  formBlock: {
    label: 'FORM',
    body: '<rect x="28" y="29" width="72" height="11" rx="3" fill="#f8f4ec"/><g fill="#393735"><rect x="28" y="54" width="184" height="16" rx="3"/><rect x="28" y="78" width="184" height="16" rx="3"/></g><rect x="28" y="102" width="67" height="15" rx="7" fill="#f37b35"/>',
  },
  marquee: {
    label: 'MARQUEE',
    body: '<path d="M0 42h240v48H0z" fill="#f37b35"/><text x="17" y="72" fill="#1c1b1a" font-family="Arial, sans-serif" font-size="19" font-weight="700">FUZZLER • FUZZLER •</text>',
  },
  features: {
    label: 'FEATURES',
    body: '<rect x="28" y="29" width="102" height="11" rx="3" fill="#f8f4ec"/><g><rect x="28" y="55" width="55" height="61" rx="4" fill="#725b90"/><rect x="93" y="55" width="55" height="61" rx="4" fill="#a06f4e"/><rect x="158" y="55" width="55" height="61" rx="4" fill="#4e7459"/></g><g fill="#f8f4ec"><circle cx="44" cy="72" r="7"/><circle cx="109" cy="72" r="7"/><circle cx="174" cy="72" r="7"/><rect x="37" y="91" width="34" height="5" rx="2"/><rect x="102" y="91" width="34" height="5" rx="2"/><rect x="167" y="91" width="34" height="5" rx="2"/></g>',
  },
  pricing: {
    label: 'PRICING',
    body: '<rect x="28" y="29" width="81" height="11" rx="3" fill="#f8f4ec"/><g fill="#f2eee5"><rect x="28" y="53" width="55" height="66" rx="4"/><rect x="93" y="53" width="55" height="66" rx="4"/><rect x="158" y="53" width="55" height="66" rx="4"/></g><g fill="#383532"><rect x="38" y="66" width="35" height="6" rx="2"/><rect x="103" y="66" width="35" height="6" rx="2"/><rect x="168" y="66" width="35" height="6" rx="2"/></g><g fill="#f37b35"><rect x="38" y="101" width="35" height="9" rx="4"/><rect x="103" y="101" width="35" height="9" rx="4"/><rect x="168" y="101" width="35" height="9" rx="4"/></g>',
  },
  schedule: {
    label: 'SCHEDULE',
    body: '<rect x="28" y="29" width="91" height="11" rx="3" fill="#f8f4ec"/><path d="M55 54v64M102 54v64M156 54v64M211 54v64M28 70h184M28 92h184" stroke="#837d73" stroke-width="2"/><rect x="57" y="56" width="41" height="12" rx="2" fill="#f37b35"/><rect x="104" y="72" width="48" height="18" rx="2" fill="#725b90"/><rect x="158" y="94" width="50" height="16" rx="2" fill="#4e7459"/>',
  },
  countdown: {
    label: 'COUNTDOWN',
    body: '<rect x="28" y="29" width="105" height="11" rx="3" fill="#f8f4ec"/><g fill="#f2eee5"><rect x="28" y="57" width="38" height="43" rx="4"/><rect x="76" y="57" width="38" height="43" rx="4"/><rect x="124" y="57" width="38" height="43" rx="4"/><rect x="172" y="57" width="38" height="43" rx="4"/></g><text x="37" y="84" fill="#282624" font-family="Arial" font-size="17" font-weight="700">03</text><text x="85" y="84" fill="#282624" font-family="Arial" font-size="17" font-weight="700">12</text><text x="133" y="84" fill="#282624" font-family="Arial" font-size="17" font-weight="700">44</text><text x="181" y="84" fill="#282624" font-family="Arial" font-size="17" font-weight="700">09</text>',
  },
  dashboard: {
    label: 'DASHBOARD',
    body: '<rect x="28" y="29" width="105" height="11" rx="3" fill="#f8f4ec"/><rect x="28" y="55" width="107" height="59" rx="4" fill="#4c6c75"/><path d="M37 101l19-18 17 8 20-25 33 34" fill="none" stroke="#f2eee5" stroke-width="3"/><rect x="145" y="55" width="67" height="26" rx="4" fill="#f37b35"/><rect x="145" y="88" width="67" height="26" rx="4" fill="#725b90"/>',
  },
  faq: {
    label: 'FAQ',
    body: '<rect x="28" y="29" width="45" height="11" rx="3" fill="#f8f4ec"/><g fill="#393735"><rect x="28" y="55" width="184" height="17" rx="3"/><rect x="28" y="79" width="184" height="17" rx="3"/><rect x="28" y="103" width="184" height="17" rx="3"/></g><g fill="#f37b35"><circle cx="197" cy="63" r="5"/><circle cx="197" cy="87" r="5"/><circle cx="197" cy="111" r="5"/></g>',
  },
  social: {
    label: 'SOCIAL',
    body: '<rect x="28" y="29" width="69" height="11" rx="3" fill="#f8f4ec"/><g><circle cx="58" cy="80" r="21" fill="#725b90"/><circle cx="120" cy="80" r="21" fill="#f37b35"/><circle cx="182" cy="80" r="21" fill="#4e7459"/></g><text x="49" y="87" fill="#fff" font-family="Arial" font-size="18" font-weight="700">f</text><text x="112" y="87" fill="#fff" font-family="Arial" font-size="18" font-weight="700">@</text><text x="174" y="87" fill="#fff" font-family="Arial" font-size="18" font-weight="700">in</text>',
  },
  postsArchive: {
    label: 'POSTS ARCHIVE',
    body: '<rect x="28" y="29" width="119" height="11" rx="3" fill="#f8f4ec"/><g fill="#b48b62"><rect x="28" y="55" width="55" height="35" rx="4"/><rect x="93" y="55" width="55" height="35" rx="4"/><rect x="158" y="55" width="55" height="35" rx="4"/></g><g fill="#f8f4ec"><rect x="28" y="99" width="49" height="6" rx="2"/><rect x="93" y="99" width="49" height="6" rx="2"/><rect x="158" y="99" width="49" height="6" rx="2"/></g>',
  },
  editionTeaser: {
    label: 'POPRZEDNIE EDYCJE',
    ground: 'cardboard',
    body: '<rect x="20" y="44" width="30" height="4" rx="1" fill="#b8352a"/><rect x="20" y="54" width="68" height="11" rx="2" fill="#2a2118"/><rect x="20" y="69" width="44" height="11" rx="2" fill="#2a2118"/><rect x="20" y="88" width="66" height="4" rx="1" fill="#8d7f68"/><rect x="20" y="96" width="54" height="4" rx="1" fill="#8d7f68"/><rect x="20" y="109" width="44" height="13" rx="3" fill="#2a2118"/><path d="M108 42h40l6 9h68v72H108z" fill="#a9803f"/><path d="M114 47l104-3v60H114z" fill="#faf5e6"/><rect x="104" y="57" width="120" height="68" rx="2" fill="#d9b36c" stroke="#a9803f"/><g transform="rotate(-4 139 91)"><rect x="114" y="66" width="50" height="48" fill="#fffdf6"/><rect x="118" y="70" width="42" height="34" fill="#6f8f96"/><circle cx="148.24" cy="80.2" r="4.08" fill="#f3e3b0"/><path d="M118 104v-10.2l13.44-9.52 10.92 8.16 7.56-4.08 10.08 6.8v8.84z" fill="#35505a"/></g><rect x="172" y="68" width="44" height="7" fill="#fffdf6"/><rect x="172" y="79" width="34" height="7" fill="#fffdf6"/><g transform="rotate(-8 194 107)"><rect x="172" y="100" width="44" height="13" rx="1" fill="none" stroke="#b8352a" stroke-width="2"/><rect x="178" y="105" width="32" height="3" rx="1" fill="#b8352a"/></g>',
  },
  editionOutline: {
    label: 'ZARYS EDYCJI',
    ground: 'cardboard',
    body: '<rect x="20" y="34" width="74" height="11" rx="2" fill="#2a2118"/><rect x="20" y="51" width="62" height="10" fill="none" stroke="#b8352a" stroke-width="1.5"/><rect x="25" y="54.5" width="52" height="3" rx="1" fill="#b8352a"/><rect x="20" y="69" width="98" height="59" fill="#fbf6e8"/><rect x="54" y="65" width="28" height="8" fill="#ead9a4"/><rect x="28" y="80" width="80" height="4" rx="1" fill="#8d7f68"/><rect x="28" y="87" width="66" height="4" rx="1" fill="#8d7f68"/><path d="M60 101.5H98" stroke="#8d7f68" stroke-dasharray="1.5 2.5"/><rect x="28" y="98" width="28" height="4" rx="1" fill="#2a2118"/><rect x="101" y="98" width="8" height="4" rx="1" fill="#b8352a"/><path d="M68 110.5H98" stroke="#8d7f68" stroke-dasharray="1.5 2.5"/><rect x="28" y="107" width="36" height="4" rx="1" fill="#2a2118"/><rect x="101" y="107" width="8" height="4" rx="1" fill="#b8352a"/><path d="M52 119.5H98" stroke="#8d7f68" stroke-dasharray="1.5 2.5"/><rect x="28" y="116" width="20" height="4" rx="1" fill="#2a2118"/><rect x="101" y="116" width="8" height="4" rx="1" fill="#b8352a"/><g transform="rotate(2 176 81)"><rect x="132" y="40" width="88" height="80" fill="#fffdf6"/><rect x="138" y="46" width="76" height="68" fill="#6f8f96"/><circle cx="192.72" cy="66.4" r="8.16" fill="#f3e3b0"/><path d="M138 114v-20.4l24.32-19.04 19.76 16.32 13.68-8.16 18.24 13.6v17.68z" fill="#35505a"/><path d="M166 35h20v10h-20z" fill="#2a2118"/><path d="M170 35c0-8 12-8 12 0" fill="none" stroke="#8c8c8c" stroke-width="2"/></g>',
  },
  albumBoard: {
    label: 'ALBUMY EDYCJI',
    ground: 'cardboard',
    body: '<rect x="20" y="32" width="72" height="11" rx="2" fill="#2a2118"/><g transform="rotate(-4 194 38)"><rect x="166" y="31" width="54" height="13" fill="none" stroke="#b8352a" stroke-width="2"/><rect x="172" y="36" width="42" height="3" rx="1" fill="#b8352a"/></g><path d="M20 57l3-8h26l3 8z" fill="#b08a48"/><path d="M54 57l3-8h26l3 8zM88 57l3-8h26l3 8z" fill="#c29c5a"/><path d="M20 57.5h200" stroke="#a9803f" stroke-width="1.5"/><rect x="24" y="66" width="42" height="52" fill="#e9e2d0" transform="rotate(7 45 92)"/><rect x="24" y="66" width="42" height="52" fill="#f4eede" transform="rotate(-6 45 92)"/><rect x="24" y="66" width="42" height="52" fill="#fffdf6"/><rect x="28" y="70" width="34" height="36" fill="#6f8f96"/><circle cx="52.48" cy="80.8" r="4.32" fill="#f3e3b0"/><path d="M28 106v-10.8l10.88-10.08 8.84 8.64 6.12-4.32 8.16 7.2v9.36z" fill="#35505a"/><rect x="28" y="110" width="22" height="3" rx="1" fill="#2a2118"/><rect x="76" y="66" width="42" height="52" fill="#e9e2d0" transform="rotate(7 97 92)"/><rect x="76" y="66" width="42" height="52" fill="#f4eede" transform="rotate(-6 97 92)"/><rect x="76" y="66" width="42" height="52" fill="#fffdf6"/><rect x="80" y="70" width="34" height="36" fill="#6f8f96"/><circle cx="104.48" cy="80.8" r="4.32" fill="#f3e3b0"/><path d="M80 106v-10.8l10.88-10.08 8.84 8.64 6.12-4.32 8.16 7.2v9.36z" fill="#35505a"/><rect x="80" y="110" width="22" height="3" rx="1" fill="#2a2118"/><rect x="127" y="66" width="42" height="52" fill="#e9e2d0" transform="rotate(7 148 92)"/><rect x="127" y="66" width="42" height="52" fill="#f4eede" transform="rotate(-6 148 92)"/><rect x="127" y="66" width="42" height="52" fill="#fffdf6"/><rect x="131" y="70" width="34" height="36" fill="#6f8f96"/><circle cx="155.48" cy="80.8" r="4.32" fill="#f3e3b0"/><path d="M131 106v-10.8l10.88-10.08 8.84 8.64 6.12-4.32 8.16 7.2v9.36z" fill="#35505a"/><rect x="131" y="110" width="22" height="3" rx="1" fill="#2a2118"/><g transform="rotate(3 198 77)"><rect x="177" y="65" width="42" height="25" fill="#fffdf6"/><rect x="180" y="68" width="36" height="17" fill="#35505a"/><path d="M195 72l8 4.5-8 4.5z" fill="#fffdf6"/></g><g transform="rotate(-2 198 107)"><rect x="177" y="95" width="42" height="25" fill="#fffdf6"/><rect x="180" y="98" width="36" height="17" fill="#35505a"/><path d="M195 102l8 4.5-8 4.5z" fill="#fffdf6"/></g>',
  },
  editionPosts: {
    label: 'WPISY EDYCJI',
    ground: 'cardboard',
    body: '<rect x="20" y="32" width="84" height="11" rx="2" fill="#2a2118"/><g transform="rotate(-4 200 38)"><rect x="176" y="31" width="44" height="13" fill="none" stroke="#b8352a" stroke-width="2"/><rect x="182" y="36" width="32" height="3" rx="1" fill="#b8352a"/></g><g transform="rotate(-1 80.0 89.0)"><path d="M20 54h120v70l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3z" fill="#efe7d3"/><rect x="24" y="58" width="112" height="35" fill="#6f8f96"/><path d="M24 93v-13l39 -10l34 8l39 -4V93z" fill="#35505a"/><rect x="24" y="98" width="84" height="6" rx="1" fill="#2a2118"/><rect x="24" y="109" width="60" height="3" rx="1" fill="#8d7f68"/></g><g transform="rotate(1 185.0 69.0)"><path d="M152 54h66v30l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3z" fill="#efe7d3"/><rect x="156" y="58" width="58" height="15" fill="#6f8f96"/><path d="M156 73v-5l20 -4l17 4l20 -2V73z" fill="#35505a"/><rect x="156" y="78" width="46" height="4" rx="1" fill="#2a2118"/><rect x="156" y="85" width="33" height="3" rx="1" fill="#8d7f68"/></g><g transform="rotate(-1 185.0 108.0)"><path d="M152 93h66v30l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3l-3 3l-3 -3z" fill="#efe7d3"/><rect x="156" y="97" width="58" height="15" fill="#6f8f96"/><path d="M156 112v-5l20 -4l17 4l20 -2V112z" fill="#35505a"/><rect x="156" y="117" width="46" height="4" rx="1" fill="#2a2118"/><rect x="156" y="124" width="33" height="3" rx="1" fill="#8d7f68"/></g>',
  },
}

/** Adds an informative thumbnail to the Payload block picker without changing the block itself. */
export const withAdminPreview = (block: Block): Block => {
  const preview = previews[block.slug]
  if (!preview) return block

  const [ground, labelColor, labelX] =
    preview.ground === 'cardboard' ? ['#cdb07a', '#5c4a2a', 20] : ['#242321', '#a9a399', 28]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140"><rect width="240" height="140" rx="8" fill="${ground}"/><text x="${labelX}" y="20" fill="${labelColor}" font-family="Arial, sans-serif" font-size="8" font-weight="700" letter-spacing="1.2">${preview.label}</text>${preview.body}</svg>`

  return {
    ...block,
    admin: {
      ...block.admin,
      images: {
        ...block.admin?.images,
        thumbnail: {
          alt: `Podgląd bloku: ${preview.label}`,
          url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
        },
      },
    },
  }
}
