// The drawn parts that are not the day itself: the hill edges where a scene begins, GitHub's mark and the few
// stars of the footer.

/** The hills a part comes over the one before with. Its colours are --ground and --ridge of the part. */
export const Edge = () => (
  <svg className="edge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    <path className="back" d="M0 62C170 4 330 14 520 52S880 96 1080 40 1330 6 1440 34V120H0z" />
    <path className="front" d="M0 96C190 56 390 42 610 74S990 112 1190 70 1380 56 1440 66V120H0z" />
  </svg>
);

export const GitHubMark = () => (
  <svg className="mark" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

export const FooterStars = () => (
  <svg className="few" aria-hidden="true">
    {Array.from({ length: 36 }, (_, i) => (
      <circle key={i} cx={`${(i * 61.8) % 100}%`} cy={`${(i * 37 + (i % 5) * 7) % 100}%`} r={i % 7 === 0 ? 3 : 1.5} />
    ))}
  </svg>
);
