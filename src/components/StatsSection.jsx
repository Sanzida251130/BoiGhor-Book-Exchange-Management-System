import { forwardRef, useCallback, useMemo, useRef, useState } from "react";
import { FaBook, FaExchangeAlt, FaLayerGroup, FaUsers } from "react-icons/fa";
import StatCard from "./StatCard.jsx";
import { useStatsSectionMotion } from "../hooks/useHomeAnimations.js";
import "./statsSection.css";

const STATS_DATA = [
  {
    id: 1,
    Icon: FaBook,
    number: 500,
    suffix: "+",
    label: "Total Books",
  },
  {
    id: 2,
    Icon: FaUsers,
    number: 200,
    suffix: "+",
    label: "Active Users",
  },
  {
    id: 3,
    Icon: FaExchangeAlt,
    number: 150,
    suffix: "+",
    label: "Successful Exchanges",
  },
  {
    id: 4,
    Icon: FaLayerGroup,
    number: 25,
    suffix: "+",
    label: "Categories",
  },
];

/**
 * Trust / activity snapshot — swap `STATS_DATA` (or fetch inside this component) when the API is ready.
 */
const StatsSection = forwardRef(function StatsSection({ homeReady }, forwardedRef) {
  const [countReveal, setCountReveal] = useState(false);
  const stats = useMemo(() => STATS_DATA, []);
  const rootRef = useRef(null);

  const setRootRef = useCallback(
    (node) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  const handleCountStart = useCallback(() => {
    setCountReveal(true);
  }, []);

  useStatsSectionMotion(homeReady, rootRef, handleCountStart);

  return (
    <section ref={setRootRef} className="stats-section" aria-labelledby="stats-section-heading">
      <div className="stats-section__bg" aria-hidden="true" />

      <div className="stats-section__inner">
        <header className="stats-section__header">
          <h2 id="stats-section-heading" className="stats-section__title">
            BoiGhor in Numbers
          </h2>
          <p className="stats-section__subtitle">
            Connecting students and readers through book sharing and exchange.
          </p>
        </header>

        <div className="stats-section__grid" role="list">
          {stats.map((item, index) => (
            <div className="stats-section__cell" role="listitem" key={item.id}>
              <StatCard
                Icon={item.Icon}
                number={item.number}
                suffix={item.suffix}
                label={item.label}
                countReveal={countReveal}
                countIndex={index}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default StatsSection;
