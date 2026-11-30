export const parseProductData = (body) => {

    if (!body || typeof body.data !== "string") {

        const error = new Error("Product data is required");
        error.statusCode = 400;

        throw error;
    }

    let data;

    try {

        data = JSON.parse(body.data);

    } catch (error) {

        const parseError = new Error("Invalid product data");
        parseError.statusCode = 400;

        throw parseError;
    }

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        const error = new Error("Invalid product data format");
        error.statusCode = 400;

        throw error;
    }

    return data;
};