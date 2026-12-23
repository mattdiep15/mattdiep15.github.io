/* ==========================================================================
   history.js — slideshows on history.html
   --------------------------------------------------------------------------
   Each .show is a scroll-snap track of screenshots, so swiping and trackpad
   scrolling are native. This adds the arrows and section labels, and keeps
   the current label in sync with whatever slide is showing. Without JS the
   controls stay hidden and the track still scrolls.
   ========================================================================== */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.show').forEach(function (show) {
    var track = show.querySelector('.show-track');
    var labels = Array.from(show.querySelectorAll('.show-label'));
    var count = labels.length;
    var slides = track.children;
    var target = 0;

    // distance from one slide to the next (slide width plus the CSS gap)
    function step() {
      return slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
    }

    function mark(i) {
      labels.forEach(function (l, n) {
        if (n === i) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
    }

    function go(i) {
      target = (i + count) % count; // the arrows wrap around
      mark(target);
      track.scrollTo({
        left: target * step(),
        behavior: reduced.matches ? 'auto' : 'smooth'
      });
    }

    labels.forEach(function (l, i) {
      l.addEventListener('click', function () { go(i); });
    });
    show.querySelector('.show-prev').addEventListener('click', function () { go(target - 1); });
    show.querySelector('.show-next').addEventListener('click', function () { go(target + 1); });

    // once a swipe (or a smooth scroll) settles, sync to where it landed
    var timer;
    track.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        target = Math.round(track.scrollLeft / step());
        mark(target);
      }, 120);
    }, { passive: true });

    // stay on the same slide when the window changes width
    window.addEventListener('resize', function () {
      track.scrollTo({ left: target * step(), behavior: 'auto' });
    });

    // fetch the hidden slides shortly before the slideshow scrolls into view
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      track.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; });
    }, { rootMargin: '600px 0px' });
    io.observe(show);

    mark(0);
  });
})();
