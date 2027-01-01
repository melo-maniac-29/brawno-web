/** A heading breaks where it is written to, not where the browser likes. */
export const Lines = ({ of }: { of: string[] }) =>
  of.map((line, i) => (
    <span className="l" key={i}>
      {line}
      {i < of.length - 1 && ' '}
    </span>
  ));
