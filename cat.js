// the cat in the sidebar window. click it and it says hi or flicks its ear

(() => {
  const picture = document.querySelector("img.sidebar-img");
  if (!picture) return;

  // the drawing comes in layers, so the face can change.
  // the tail and ladybug photo are film strips: 14 frames side by side
  const strip = (name, x, y, w, h) => `
    <svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden">
      <g class="strip" style="--length:${w * -14}px"><image href="images/cat-${name}-day.webp" width="${w * 14}" height="${h}"/></g>
    </svg>`;
  // doodled by hand, so they match the rest of the drawing
  const heart = (x, y) => `
    <path transform="translate(${x} ${y})" d="M1 9C-5-6-27-3-23 13C-20 26-7 31 2 41C9 30 24 25 25 10C26-5 7-7 1 9Z"/>`;

  const hi = `
    <path class="balloon" d="M905 262C872 246 862 214 872 186C886 146 940 134 984 138C1038 142 1076 164 1077 202C1078 244 1030 268 972 268C955 268 940 267 928 265C918 282 900 294 878 298C892 286 902 274 905 262Z"/>
    <path class="letters" d="M930 166C928 192 927 214 926 240M927 217C934 199 952 196 956 211C958 220 957 230 957 240M985 203C984 216 984 228 984 240M985 179L985.5 180M1015 166C1014 184 1013 200 1012 216M1011 239L1011.5 240"/>`;

  const cat = document.createElement("button");
  cat.type = "button";
  cat.className = "sidebar-img cat";
  cat.innerHTML = `
    <svg viewBox="0 0 1085 725" aria-hidden="true">
      <image href="images/cat-room-day.webp" width="1085" height="725"/>
      ${strip("photo", 538, 205, 74, 50)}
      ${strip("tail", 735, 540, 265, 185)}

      <path class="ear ink" d="M775.7 294L794 261L799 273L801 282L799 290"/>

      <g class="face f-awake">
        <path class="eyes" fill-rule="evenodd" d="M781.5 316.3L780.0 315.8L779.3 315.2L775.3 316.2L775.2 317.8L777.0 320.5L774.7 322.7L774.0 322.5L773.5 321.0L771.0 320.8L770.2 321.2L768.0 324.3L767.8 327.7L768.2 329.5L771.0 330.7L775.7 329.7L781.8 321.2L782.0 318.0ZM802.5 330.0L800.2 329.8L799.0 330.7L799.2 331.8L802.0 334.2L802.0 334.8L800.8 336.0L800.2 336.0L798.3 334.0L795.2 334.0L793.0 335.8L790.3 339.3L790.2 340.3L790.8 341.5L794.5 344.7L796.3 344.8L798.0 343.7L799.8 341.2L803.7 337.5L803.8 336.2L804.8 335.2L804.8 333.3Z"/>
      </g>

      <g class="face f-happy">
        <path class="ink" d="M766 329Q774 313 782 329M789 343Q797 327 805 343"/>
        <g class="hearts">${heart(786, 232)}${heart(826, 190)}${heart(744, 200)}</g>
        <g class="bubble">${hi}</g>
      </g>

    </svg>`;

  // each reaction goes back to normal after a moment
  let timer;
  const mood = (name, lasts) => {
    clearTimeout(timer);
    cat.dataset.mood = name;
    timer = setTimeout(() => { cat.dataset.mood = "awake"; }, lasts);
  };

  let pets = 0;
  cat.addEventListener("click", () => {
    pets += 1;
    if (pets % 3 === 0) mood("flick", 1000);
    else mood("happy", 2200);
  });

  cat.dataset.mood = "awake";
  cat.setAttribute("aria-label", "Say hi to the cat");
  picture.replaceWith(cat);
})();
