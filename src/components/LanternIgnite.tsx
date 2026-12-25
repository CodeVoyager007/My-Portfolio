import "./styles/LanternIgnite.css";

/** Opening moment: a lantern spark that opens onto the page. CSS only, so it never waits for JavaScript. */
const LanternIgnite = () => (
  <div className="ignite" aria-hidden="true">
    <span className="ignite-spark" />
  </div>
);

export default LanternIgnite;
