document.addEventListener('DOMContentLoaded', () => {
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (!reveals.length) return;

  if (!('IntersectionObserver' in window)) {
    reveals.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // If target contains multiple reveal children, stagger them
        const childReveals = entry.target.querySelectorAll ? entry.target.querySelectorAll('.reveal') : [];
        if (childReveals && childReveals.length > 1) {
          entry.target.classList.add('staggered');
          childReveals.forEach((el, i) => {
            el.style.transitionDelay = `${i * 90}ms`;
            el.classList.add('is-visible');
          });
        } else {
          entry.target.classList.add('is-visible');
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach((element) => observer.observe(element));
});
