/* Shared by the site (index.html) and the editor (admin.html): icons, content
   migrations and race arithmetic. No DOM access, so it can be tested in Node
   (node --test tests/). */
(function (root) {
  'use strict';

  /* ---------- icons ----------
     One set for the whole project: 16px grid, 1.5px strokes, square caps, mitred joins. */
  var ICONS = {
    right:  '<path d="M6 3l5 5-5 5"/>',
    left:   '<path d="M10 3L5 8l5 5"/>',
    down:   '<path d="M3 6l5 5 5-5"/>',
    close:  '<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/>',
    play:   '<path d="M5 3v10l8-5z" fill="currentColor"/>',
    link:   '<path d="M7 3H3v10h10V9M10 2.5h3.5V6M13 3L7.5 8.5"/>',
    plus:   '<path d="M8 3v10M3 8h10"/>',
    trash:  '<path d="M2.5 4.5h11M6 4V2.5h4V4M4 5v8.5h8V5M6.75 7.5v3.5M9.25 7.5v3.5"/>',
    grip:   '<path d="M3 5h10M3 8h10M3 11h10"/>',
    undo:   '<path d="M6 3L3 6l3 3M3.5 6H13v7H6"/>',
    redo:   '<path d="M10 3l3 3-3 3M12.5 6H3v7h7"/>',
    gear:   '<path d="M2 4.5h12M2 11.5h12M5 2.5h2.5v4H5zM8.5 9.5H11v4H8.5z" />',
    camera: '<path d="M2 5h3l1-2h4l1 2h3v8H2zM6 7h4v4H6z"/>',
    image:  '<path d="M2.5 3h11v10h-11zM3 11l3.5-3.5L10 11l1.5-1.5L13 11"/>',
    flag:   '<path d="M4 14V2.5h8.5L10.5 6l2 3.5H4"/>',
    text:   '<path d="M3 4h10M3 8h10M3 12h6"/>'
  };
  function icon(name, size) {
    var s = size || 16;
    return '<svg class="icon" viewBox="0 0 16 16" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor"' +
      ' stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" vector-effect="non-scaling-stroke" aria-hidden="true" focusable="false">' +
      (ICONS[name] || '') + '</svg>';
  }

  root.SiteCore = { icon: icon, ICONS: ICONS };
})(typeof window !== 'undefined' ? window : globalThis);
