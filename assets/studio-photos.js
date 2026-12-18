// Keep the selected focal point centred wherever the frame allows.
(() => {
  const assets = new URL(".", document.currentScript.src);
  const photos = [
    // Frame, file, horizontal and vertical focus.
    [".agenda-photo", "studio79/4.webp", .755, .565],
    [".shape-strip .photo:first-child", "studio-palettes/arc-portraits/08.webp", .5, .37],
    [".shape-strip .capsule", "studio79/61-capsule.webp", .48, .48],
    [".shape-strip .photo:last-child", "studio-palettes/portraits/01.webp", .505, .35],
    [".method-image", "studio-palettes/methods/06.webp", .57, .33],
    ["#join .j-art", "studio79/14.webp", .495, .46]
  ];

  function offset(size, length, focus) {
    return Math.min(0, Math.max(size - length, size / 2 - focus * length));
  }

  for (const [selector, file, focusX, focusY] of photos) {
    const frame = document.querySelector(selector);
    const photo = new Image();
    function resize() {
      const w = frame.clientWidth, h = frame.clientHeight;
      const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
      const width = photo.naturalWidth * scale, height = photo.naturalHeight * scale;
      const x = offset(w, width, focusX), y = offset(h, height, focusY);
      frame.style.setProperty("--studio-photo",
        'url("' + photo.src + '") ' + x + 'px ' + y + 'px / ' + width + 'px ' + height + 'px no-repeat');
    }
    photo.onload = () => {
      resize();
      new ResizeObserver(resize).observe(frame);
      frame.dataset.photoState = "ready";
    };
    photo.src = new URL(file, assets).href;
  }
})();
