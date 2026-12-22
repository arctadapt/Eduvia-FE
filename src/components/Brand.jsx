import PropTypes from "prop-types";
export default function Brand({ light = false }) {
  return (
    <div className={"brand" + (light ? " brand-light" : "")}>
      <img src="/logo.png" alt="" />
      <div>
        <strong>
          eduvia<span>.</span>
        </strong>
        <small>Rencana Pembelajaran Online</small>
      </div>
    </div>
  );
}

Brand.propTypes = { light: PropTypes.bool };
