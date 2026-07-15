import "./stepCard.css";

/**
 * Single “How it works” step — reusable for any step-based onboarding or flows.
 */
export default function StepCard({ step, icon, title, description }) {
  return (
    <article className="step-card">
      <div className="step-card__glow" aria-hidden="true" />
      <span className="step-card__badge" aria-hidden="true">
        {step}
      </span>
      <div className="step-card__icon-wrap" aria-hidden="true">
        <span className="step-card__icon">{icon}</span>
      </div>
      <h3 className="step-card__title">{title}</h3>
      <p className="step-card__description">{description}</p>
    </article>
  );
}
