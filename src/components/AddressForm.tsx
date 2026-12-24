import { ShippingAddressElement } from "@stripe/react-stripe-js/checkout";
import React from "react";

const AddressForm = () => {
  return (
    <div className="form-field">
      <h3 className="form-label">Delivery address</h3>
      <ShippingAddressElement />
    </div>
  );
};

export default AddressForm;
