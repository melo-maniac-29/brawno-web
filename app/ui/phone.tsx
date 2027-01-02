// A screen of the app, in a phone: the app draws them itself and tool/app-pictures.mjs brings them here. In the dark the dark one; `one` has the same colours in both.
export const Phone = ({ name, alt, one }: { name: string; alt: string; one?: boolean }) => (
  <figure className="phone">
    {(one ? [''] : ['-light', '-dark']).map((look) => (
      <img
        className={look.slice(1)}
        src={`/img/app/${name}${look}.webp`}
        alt={alt}
        width={780}
        height={1688}
        loading="lazy"
        key={look}
      />
    ))}
  </figure>
);
