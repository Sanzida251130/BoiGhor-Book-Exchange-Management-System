import { forwardRef, Fragment, useMemo } from "react";
import StepCard from "./StepCard.jsx";
import "./howItWorks.css";

const STEPS = [
  {
    step: "01",
    icon: "📖",
    title: "Upload Your Book",
    description: "List your old or unused books with images and details.",
  },
  {
    step: "02",
    icon: "🔁",
    title: "Connect With Others",
    description: "Find students and readers from your institution or area.",
  },
  {
    step: "03",
    icon: "🤝",
    title: "Exchange or Sell",
    description: "Exchange, sell, or donate books safely and easily.",
  },
];

/**
 * Explains the BoiGhor flow for first-time visitors — copy lives in `STEPS` for easy edits.
 */
const HowItWorks = forwardRef(function HowItWorks(_props, ref) {
  const steps = useMemo(() => STEPS, []);

  return (
    <section
      ref={ref}
      className="how-it-works"
      aria-labelledby="how-it-works-heading"
    >
      <div className="how-it-works__bg" aria-hidden="true" />

      <div className="how-it-works__inner">
        <header className="how-it-works__header">
          <h2 id="how-it-works-heading" className="how-it-works__title">
            How BoiGhor Works
          </h2>
          <p className="how-it-works__subtitle">
            Exchange, sell, or donate books in just a few simple steps.
          </p>
        </header>

        <div className="how-it-works__grid" role="list">
          {steps.map((item, index) => (
            <Fragment key={item.step}>
              <div className="how-it-works__cell" role="listitem">
                <StepCard
                  step={item.step}
                  icon={item.icon}
                  title={item.title}
                  description={item.description}
                />
              </div>
              {index < steps.length - 1 ? (
                <div className="how-it-works__connector" aria-hidden="true">
                  <span className="how-it-works__connector-dash" />
                  <span className="how-it-works__connector-arrow">→</span>
                </div>
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
});

export default HowItWorks;
