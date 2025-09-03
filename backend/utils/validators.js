export function validateCustomer(data) {
    const { first_name, last_name, phone_number } = data;

     if (!first_name || !last_name || !phone_number) {
        return "All mandatory fields are required (firstName, lastName, phoneNumber, city, state,pincode)";
    }

    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phoneRegex.test(phone_number)) return "Invalid phoneNumber format";
    
    return null;
}

export function validateAddress(data) {
  const { customer_id, addressLine, city, state, pincode, address_type } = data;

  if (!customer_id || !address_details || !city || !state || !pincode || !address_type) {
    return "All mandatory fields are required (customerId, addressLine, city, state, pincode, addressType)";
  }

  // Allow only shipping or billing
  const allowedTypes = ["shipping", "billing"];
  if (!allowedTypes.includes(addressType.toLowerCase())) {
    return "addressType must be either 'shipping' or 'billing'";
  }

  return null;
}