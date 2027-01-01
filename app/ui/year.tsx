// The example year of one lift, as a line over its weights. The words beside it say the same.
const KG = [30, 35, 32.5, 37.5, 40, 37.5, 40, 45, 42.5, 47.5, 45, 50];

export const Year = () => {
  const line = KG.map((kg, i) => `${(i * 1200) / (KG.length - 1)},${300 - (kg - 25) * 11}`).join(' ');
  return (
    <figure className="year">
      <p className="to">50 kg</p>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" role="img" aria-label="Bench press over an example year, from 30 kg in January to 50 kg in December.">
        <polygon points={`0,300 ${line} 1200,300`} />
        <polyline points={line} vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="from">
        <span>30 kg</span>
        <span aria-hidden="true">January to December</span>
      </p>
    </figure>
  );
};
