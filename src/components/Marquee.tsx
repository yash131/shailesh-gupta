export default function Marquee({ reverse = false }) {
  return (
    <div className="band" aria-hidden>
      <div data-speed={reverse ? -1 : 1}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>
            SAP CRM　✦　ORDER TO CASH　✦　SLA MANAGEMENT　✦　POWER
            BI　✦　E-COMMERCE　✦　
          </span>
        ))}
      </div>
    </div>
  );
}
