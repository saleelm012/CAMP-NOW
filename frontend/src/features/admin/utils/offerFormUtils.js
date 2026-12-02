// Convert backend UTC date to local datetime input value

export const toLocalDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 16);
};

// Prepare initial form values

export const getInitialOfferValues = (offer = null) => {
  if (!offer) {
    return {
      name: "",
      offerType: "product",
      productId: "",
      categoryId: "",
      discountPercentage: "",
      startDate: "",
      endDate: "",
      isActive: true,
      __v: null,
    };
  }

  return {
    name: offer.name || "",
    offerType: offer.offerType || "product",

    productId: offer.productId?._id || offer.productId || "",

    categoryId: offer.categoryId?._id || offer.categoryId || "",

    discountPercentage: String(offer.discountPercentage ?? ""),

    startDate: toLocalDateTime(offer.startDate),
    endDate: toLocalDateTime(offer.endDate),

    isActive: offer.isActive === true,

    __v: offer.__v,
  };
};

// Prepare API request payload

export const buildOfferPayload = (values, isEditing = false) => {
  const payload = {
    name: values.name.trim(),

    offerType: values.offerType,

    productId: values.offerType === "product" ? values.productId : null,

    categoryId: values.offerType === "category" ? values.categoryId : null,

    discountPercentage: Number(values.discountPercentage),

    startDate: new Date(values.startDate).toISOString(),

    endDate: new Date(values.endDate).toISOString(),

    isActive: values.isActive,
  };

  if (isEditing) {
    payload.__v = values.__v;
  }

  return payload;
};
