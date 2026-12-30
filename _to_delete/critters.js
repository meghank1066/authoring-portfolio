// the little meadow stickers that sit on top of each project card.
// pick one in json/projects.json with "critter": "bee" (or any name below).
// they are all drawn on a 100 x 100 square. class names like "wing" are what cards.css moves on hover
const critters = {
  // sporex: a mushroom puffing out spores
  mushroom: `
    <path fill="#FFFBF4" d="M41 55 C42 68 38 78 36 87 C44 92 57 92 64 87 C61 78 58 68 59 55 Z"/>
    <path fill="#FFBC7D" d="M14 56 C14 32 31 18 50 18 C70 18 87 33 86 56 C72 62 28 62 14 56 Z"/>
    <path fill="#FFFBF4" d="M31 36 c5 -4 11 0 9 5 c-2 5 -11 4 -9 -5 Z M56 29 c6 -3 11 3 8 7 c-4 5 -12 0 -8 -7 Z M65 47 c4 -3 9 0 7 4 c-2 3 -9 2 -7 -4 Z M44 50 c3 -2 6 0 5 3 c-2 2 -6 1 -5 -3 Z"/>
    <path fill="none" d="M46 66 C46 72 45 76 44 80 M53 65 C54 70 54 73 55 77"/>
    <g class="spores"><circle cx="24" cy="17" r="2.6" fill="#FFFDB0"/><circle cx="76" cy="14" r="3.2" fill="#FFFDB0"/><circle cx="51" cy="8" r="2.4" fill="#FFFDB0"/></g>`,

  // this site: the bee from the logo
  bee: `
    <g class="wing wing-back"><path fill="#C7E2F5" d="M53 42 C52 22 66 8 76 14 C86 21 74 38 58 45 Z"/></g>
    <g class="wing"><path fill="#E6F2FA" d="M47 43 C34 32 30 13 41 9 C53 6 58 26 54 43 Z"/></g>
    <path fill="#FFD66B" d="M19 57 C20 42 36 38 53 40 C72 42 85 50 86 59 C85 70 70 77 51 76 C33 76 19 71 19 57 Z"/>
    <path fill="none" stroke-width="6" d="M46 42 C42 52 42 65 46 74 M61 43 C58 53 58 65 61 74 M75 48 C73 55 73 63 75 69"/>
    <path fill="none" d="M86 59 L93 61 M27 43 C24 35 20 31 14 31 M35 40 C33 32 30 28 25 26"/>
    <circle cx="29" cy="54" r="2.4" fill="#2B2A1E"/>
    <path fill="none" d="M25 63 C28 66 32 66 34 63"/>`,

  // comment accessibility: a bluebell you can hear
  bluebell: `
    <path fill="none" d="M30 94 C28 62 34 26 62 16 C70 14 75 18 76 25"/>
    <path fill="#BACBB8" d="M30 92 C14 84 9 66 11 52 C24 60 32 74 30 92 Z"/>
    <path fill="none" d="M38 45 C45 40 50 41 53 46"/>
    <g class="bell"><path fill="#ADA5FF" d="M76 25 C89 27 90 41 95 53 C90 52 87 55 85 59 C81 55 75 55 71 59 C69 54 65 52 59 53 C65 42 64 28 76 25 Z"/><circle cx="78" cy="62" r="2.6" fill="#FFFDB0"/></g>
    <g class="bell bell-small"><path fill="#C9C4FF" d="M53 46 C62 48 62 58 65 67 C61 66 59 69 57 72 C54 69 49 69 47 71 C46 68 43 66 39 67 C44 59 44 48 53 46 Z"/></g>
    <path class="ring" fill="none" d="M66 80 C71 84 78 84 83 80 M62 88 C70 95 81 95 88 88"/>`,

  // nexspace: a dragonfly, because its eyes are basically a headset
  dragonfly: `
    <g class="wing wing-back"><path fill="#C7E2F5" d="M47 38 C34 22 14 14 7 22 C2 31 24 43 47 43 Z M53 38 C66 22 86 14 93 22 C98 31 76 43 53 43 Z"/></g>
    <g class="wing"><path fill="#E0B0DA" d="M47 45 C30 44 13 50 14 58 C17 66 37 58 48 48 Z M53 45 C70 44 87 50 86 58 C83 66 63 58 52 48 Z"/></g>
    <path fill="#BACBB8" d="M44 34 C44 29 56 29 56 34 C58 44 55 52 54 60 C54 74 52 86 50 95 C48 86 46 74 46 60 C45 52 42 44 44 34 Z"/>
    <path fill="none" d="M46 58 L54 58 M46 67 L54 67 M47 76 L53 76"/>
    <path fill="#ADA5FF" d="M50 17 C42 10 31 15 33 24 C35 33 46 32 50 27 C54 32 65 33 67 24 C69 15 58 10 50 17 Z"/>
    <path fill="none" stroke="#FFFBF4" d="M38 21 C39 18 41 17 43 17 M56 20 C57 18 59 17 61 17"/>`,

  // dublin bikes: a snail with a wheel for a shell
  snail: `
    <path fill="#FFE3C2" d="M7 87 C22 82 28 78 35 74 L70 76 C74 66 73 56 77 48 C80 41 91 43 92 52 C93 66 88 84 74 88 C54 91 26 91 7 87 Z"/>
    <path fill="none" d="M80 45 C79 38 76 34 73 31 M88 45 C89 38 91 34 94 31"/>
    <circle cx="73" cy="30" r="2.6" fill="#2B2A1E"/><circle cx="94" cy="30" r="2.6" fill="#2B2A1E"/>
    <path fill="none" d="M82 60 C85 62 87 61 89 59"/>
    <g class="wheel"><circle cx="43" cy="51" r="28" fill="#BACBB8"/><circle cx="43" cy="51" r="21" fill="#FFFBF4"/>
    <path fill="none" stroke-width="1.8" d="M43 30 V72 M22 51 H64 M28 36 L58 66 M58 36 L28 66"/><circle cx="43" cy="51" r="5" fill="#FFBC7D"/></g>`,

  // fashion society: a butterfly in a gingham and polka dot two-piece
  butterfly: `
    <g class="wing wing-left"><path fill="#F4A9B8" d="M48 48 C40 24 18 10 9 20 C2 32 15 54 47 54 Z"/><path fill="#ADA5FF" d="M47 55 C28 54 15 64 20 77 C26 90 44 80 48 60 Z"/>
    <path fill="none" stroke-width="1.8" d="M17 17 C22 30 28 42 34 52 M27 20 C32 32 37 42 42 53 M7 29 C18 29 30 32 42 37 M11 40 C22 40 34 42 45 46"/>
    <circle cx="29" cy="67" r="2.6" fill="#FFFBF4" stroke="none"/><circle cx="37" cy="64" r="2.2" fill="#FFFBF4" stroke="none"/><circle cx="29" cy="77" r="2.6" fill="#FFFBF4" stroke="none"/><circle cx="38" cy="73" r="2.4" fill="#FFFBF4" stroke="none"/></g>
    <g class="wing wing-right"><path fill="#F4A9B8" d="M52 48 C60 24 82 10 91 20 C98 32 85 54 53 54 Z"/><path fill="#ADA5FF" d="M53 55 C72 54 85 64 80 77 C74 90 56 80 52 60 Z"/>
    <path fill="none" stroke-width="1.8" d="M83 17 C78 30 72 42 66 52 M73 20 C68 32 63 42 58 53 M93 29 C82 29 70 32 58 37 M89 40 C78 40 66 42 55 46"/>
    <circle cx="71" cy="67" r="2.6" fill="#FFFBF4" stroke="none"/><circle cx="63" cy="64" r="2.2" fill="#FFFBF4" stroke="none"/><circle cx="71" cy="77" r="2.6" fill="#FFFBF4" stroke="none"/><circle cx="62" cy="73" r="2.4" fill="#FFFBF4" stroke="none"/></g>
    <path fill="#2B2A1E" d="M50 38 C54 42 54 66 50 77 C46 66 46 42 50 38 Z"/>
    <path fill="none" d="M49 38 C47 28 43 23 37 21 M51 38 C53 28 57 23 63 21"/>`,

  // nintendo: the site's ladybug, spots laid out like buttons
  ladybug: `
    <path fill="none" d="M24 48 L12 42 M21 62 L8 63 M27 75 L16 84 M76 48 L88 42 M79 62 L92 63 M73 75 L84 84 M43 20 C40 12 36 9 30 9 M57 20 C60 12 64 9 70 9"/>
    <path fill="#2B2A1E" d="M31 37 C31 23 40 18 50 18 C60 18 69 23 69 37 Z"/>
    <circle cx="42" cy="28" r="2.8" fill="#FFFBF4" stroke="none"/><circle cx="58" cy="28" r="2.8" fill="#FFFBF4" stroke="none"/>
    <path fill="#C7E2F5" d="M50 38 C38 48 36 74 50 86 C64 74 62 48 50 38 Z"/>
    <g class="shell shell-left"><path fill="#D8394A" d="M50 34 C30 33 20 47 20 61 C20 78 34 89 50 90 Z"/>
    <path fill="none" stroke-width="5.5" d="M35 53 V70 M26.500 61.500 H43.500"/></g>
    <g class="shell shell-right"><path fill="#D8394A" d="M50 34 C70 33 80 47 80 61 C80 78 66 89 50 90 Z"/>
    <g fill="#2B2A1E" stroke="none"><circle cx="65" cy="52" r="4"/><circle cx="65" cy="71" r="4"/><circle cx="56.500" cy="61.500" r="4"/><circle cx="73.500" cy="61.500" r="4"/></g></g>`,

  // insurance: a caterpillar climbing like a bar chart
  caterpillar: `
    <path fill="none" d="M18 86 V93 M35 85 V92 M52 81 V90 M68 72 V82"/>
    <g class="hump h1"><circle cx="18" cy="76" r="12" fill="#BACBB8"/></g>
    <g class="hump h2"><circle cx="35" cy="72" r="14" fill="#FFFDB0"/></g>
    <g class="hump h3"><circle cx="53" cy="65" r="16" fill="#BACBB8"/></g>
    <g class="hump h4"><path fill="none" d="M66 27 C64 18 60 14 54 13 M79 26 C81 17 85 13 91 12"/><circle cx="73" cy="45" r="20" fill="#FFFDB0"/>
    <circle cx="67" cy="42" r="2.5" fill="#2B2A1E"/><circle cx="81" cy="42" r="2.5" fill="#2B2A1E"/><path fill="none" d="M69 51 C72 55 77 55 80 51"/></g>`,

  // food index: a strawberry
  strawberry: `
    <g class="fruit"><path fill="#D8394A" d="M50 31 C68 21 87 32 83 52 C79 72 62 89 50 93 C38 89 21 72 17 52 C13 32 32 21 50 31 Z"/>
    <path fill="none" stroke="#FFFDB0" d="M33 47 l1 4 M49 49 l1 4 M66 47 l-1 4 M40 61 l1 4 M58 61 l-1 4 M49 74 l1 4 M27 59 l1 3 M73 59 l-1 3"/>
    <path fill="#BACBB8" d="M50 29 C42 20 30 19 23 25 C28 30 32 33 38 33 C37 38 38 41 40 44 C45 42 48 39 50 35 C52 39 55 42 60 44 C62 41 63 38 62 33 C68 33 72 30 77 25 C70 19 58 20 50 29 Z"/>
    <path fill="none" d="M50 29 C50 20 52 13 58 8"/></g>`
};

// draws the critter twice: a thick cream copy underneath makes the cut-out sticker edge
function critterSticker(name) {
  const drawing = critters[name];
  if (!drawing) return '';
  return `
    <span class="critter critter-${name}" aria-hidden="true">
      <svg viewBox="-6 -6 112 112" focusable="false">
        <g class="critter-edge">${drawing}</g>
        <g class="critter-ink">${drawing}</g>
      </svg>
    </span>`;
}
