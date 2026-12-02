import api from "../../../axios/axios";

// Get all offers

export const getOffers = async (params) => {
  const response = await api.get("/admin/offers", {
    params,
  });

  return response.data;
};

// Get single offer

export const getOfferById = async (id) => {
  const response = await api.get(`/admin/offers/${id}`);

  return response.data;
};

// Create offer

export const addOffer = async (offerData) => {
  const response = await api.post("/admin/offers", offerData);

  return response.data;
};

// Edit offer

export const editOffer = async (id, offerData) => {
  const response = await api.patch(`/admin/offers/${id}`, offerData);

  return response.data;
};

// Activate or deactivate offer

export const updateOfferStatus = async (id, isActive, version) => {
  const response = await api.patch(`/admin/offers/${id}/status`, {
    isActive,
    __v: version,
  });

  return response.data;
};

// Soft delete offer

export const deleteOffer = async (id, version) => {
  const response = await api.delete(`/admin/offers/${id}`, {
    data: {
      __v: version,
    },
  });

  return response.data;
};
