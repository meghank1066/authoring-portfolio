// the cat in the sidebar window. click it and it purrs or flicks its ear by day,
// and wakes up grumpy at night. it yawns and dozes off when the page goes dark

(() => {
  const picture = document.querySelector("img.sidebar-img");
  if (!picture) return;

  const isNight = () => document.documentElement.dataset.theme === "dark";

  // one day and one night version of each layer. a strip is 14 frames side by side
  const art = (name) => ["day", "night"].map((time) =>
    `<image class="${time}-art" href="images/cat-${name}-${time}.webp"`);
  const room = art("room").map((img) => `${img} width="1085" height="725"/>`).join("");
  const strip = (name, x, y, w, h) => `
    <svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden">
      <g class="strip" style="--length:${w * -14}px">${art(name).map((img) => `${img} width="${w * 14}" height="${h}"/>`).join("")}</g>
    </svg>`;
  const heart = (x, y) => `<path d="M${x} ${y}c-8-14-29-10-24 6 3 11 16 18 24 26 8-8 21-15 24-26 5-16-16-20-24-6z"/>`;

  const cat = document.createElement("button");
  cat.type = "button";
  cat.className = "sidebar-img cat";
  cat.innerHTML = `
    <svg viewBox="0 0 1085 725" aria-hidden="true">
      ${room}
      ${strip("photo", 538, 205, 74, 50)}
      ${strip("tail", 735, 540, 265, 185)}

      <path class="ear ink" d="M775.7 294L794 261L799 273L801 282L799 290"/>

      <g class="face f-awake">
        <path class="eyes" fill-rule="evenodd" d="M781.5 316.3L780.0 315.8L779.3 315.2L775.3 316.2L775.2 317.8L777.0 320.5L774.7 322.7L774.0 322.5L773.5 321.0L771.0 320.8L770.2 321.2L768.0 324.3L767.8 327.7L768.2 329.5L771.0 330.7L775.7 329.7L781.8 321.2L782.0 318.0ZM802.5 330.0L800.2 329.8L799.0 330.7L799.2 331.8L802.0 334.2L802.0 334.8L800.8 336.0L800.2 336.0L798.3 334.0L795.2 334.0L793.0 335.8L790.3 339.3L790.2 340.3L790.8 341.5L794.5 344.7L796.3 344.8L798.0 343.7L799.8 341.2L803.7 337.5L803.8 336.2L804.8 335.2L804.8 333.3Z"/>
      </g>

      <g class="face f-asleep">
        <path class="ink" d="M766.5 318Q768 331 782 328M789.5 332Q791 345 805 342"/>
        <g class="zzz ink">
          <path d="M688 377l15-2l-14 17l16-1"/>
          <path d="M667 347l21-3l-20 24l22-2"/>
          <path d="M641 309l29-4l-27 33l30-3"/>
        </g>
      </g>

      <g class="face f-purr">
        <path class="ink" d="M766 329Q774 313 782 329M789 343Q797 327 805 343"/>
        <g class="hearts">${heart(815, 232)}${heart(862, 250)}${heart(776, 205)}</g>
        <text class="word" x="674" y="372">purr</text>
      </g>

      <g class="face f-yawn">
        <path class="ink" d="M767 326Q774 318 783 325M790 341Q798 333 806 340"/>
        <ellipse class="yawn-mouth" cx="777" cy="351" rx="10.5" ry="15" transform="rotate(20 777 351)"/>
      </g>

      <g class="face f-grumpy">
        <path class="ink" d="M765 313L783 323M807 329L791 330M767 322L782 328M791 337L806 338"/>
        <path d="M770 324a5 5 0 0 0 9 4zM794 337.5a5 5 0 0 0 10 .5z" fill="currentColor"/>
        <text class="word" x="664" y="362">hmph</text>
      </g>
    </svg>`;

  // each mood goes back to normal after a moment
  let timer;
  const mood = (name, lasts) => {
    clearTimeout(timer);
    cat.dataset.mood = name;
    if (lasts) timer = setTimeout(rest, lasts);
  };
  const rest = () => {
    mood(isNight() ? "asleep" : "awake");
    cat.setAttribute("aria-label", isNight() ? "Wake the sleeping cat" : "Pet the cat");
  };

  let pets = 0;
  cat.addEventListener("click", () => {
    if (isNight()) return mood("grumpy", 2300);
    pets += 1;
    if (pets % 3 === 0) mood("flick", 1000);
    else mood("purr", 2200);
  });

  // theme.js sends this when someone clicks the sun or moon
  document.addEventListener("themechange", () => {
    rest();
    if (isNight()) mood("yawn", 3200);
  });

  rest();
  picture.replaceWith(cat);
})();
