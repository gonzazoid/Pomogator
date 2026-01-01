import React from "react";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin

const IconTripleDots = ({
  style,
  color,
  className,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height={platform === "desktop" ? "21px" : "4rem"}
    width={platform === "desktop" ? "21px" : "4rem"}
    viewBox="0 0 24 24"
    style={style}
    className={className}
  >
    <g data-name="20x20/three-dots--grey" transform="translate(24) rotate(90)">
      <circle cx="1" cy="1" r="1" transform="translate(5 11)" stroke={color || "#000000"} strokeMiterlimit="10" strokeWidth="0.5" />
      <circle cx="1" cy="1" r="1" transform="translate(11 11)" stroke={color || "#000000"} strokeMiterlimit="10" strokeWidth="0.5" />
      <circle cx="1" cy="1" r="1" transform="translate(17 11)" stroke={color || "#000000"} strokeMiterlimit="10" strokeWidth="0.5" />
    </g>
  </svg>
);

export default IconTripleDots;
