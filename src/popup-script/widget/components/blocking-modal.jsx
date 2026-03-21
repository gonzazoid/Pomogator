import React from "react";

import "./blocking-modal.css";

const Modal = (/* { onCancel } */) => (
// just shut up!!!
/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */
  <>
    {/* The transparent backdrop that blocks all interaction */}
    <div className="modal-backdrop" />

    {/* The actual modal content container */}
    <div className="modal-content">
      <h2>Action in progress</h2>
      <p>Please wait</p>
      { /* <button type="button" onClick={onCancel}>Close Modal</button> */ }
    </div>
  </>
/* eslint-enable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */
);

export default Modal;
