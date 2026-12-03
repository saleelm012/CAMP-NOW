const shopStates = new Map();

const MAX_SAVED_STATES = 20;

// Save Shop State

export const saveShopState = (locationKey, state) => {
  if (!locationKey) return;

  shopStates.delete(locationKey);

  shopStates.set(locationKey, {
    ...state,
  });

  if (shopStates.size > MAX_SAVED_STATES) {
    const oldestKey = shopStates.keys().next().value;

    shopStates.delete(oldestKey);
  }
};

// Get Saved Shop State

export const getShopState = (locationKey) => {
  return shopStates.get(locationKey) || null;
};

// Remove Specific Shop State

export const removeShopState = (locationKey) => {
  shopStates.delete(locationKey);
};

// Clear All Saved Shop States

export const clearShopStates = () => {
  shopStates.clear();
};
