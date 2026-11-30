import sharp from "sharp";
import cloudinary from "../config/cloudinary.js";

// Process and optimize image
const processImage = async (buffer) => {
    try {
        const image = sharp(buffer, {
            limitInputPixels: 20000000
        });

        const metadata = await image.metadata();

        const allowedFormats = ["jpeg", "png", "webp"];

        if (!allowedFormats.includes(metadata.format)) {
            throw new Error("Invalid image format");
        }

        return await image
            .rotate()
            .resize({
                width: 1200,
                height: 1200,
                fit: "inside",
                withoutEnlargement: true
            })
            .webp({ quality: 80 })
            .toBuffer();

    } catch (error) {
        const imageError = new Error(
            "Invalid or unsupported image"
        );

        imageError.statusCode = 400;

        throw imageError;
    }
};


// Upload single image
export const uploadImage = async (buffer) => {

    const processedBuffer = await processImage(buffer);

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "camp-nou/products",
                resource_type: "image"
            },
            (error, result) => {

                if (error || !result) {
                    const uploadError = new Error(
                        "Image upload failed"
                    );

                    uploadError.statusCode = 502;

                    return reject(uploadError);
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        uploadStream.end(processedBuffer);
    });
};


// Delete single image
export const deleteImage = async (publicId) => {

    const result = await cloudinary.uploader.destroy(
        publicId,
        {
            resource_type: "image",
            invalidate: true
        }
    );

    if (!["ok", "not found"].includes(result.result)) {
        throw new Error("Image deletion failed");
    }

    return result;
};


// Upload multiple images
export const uploadMultipleImages = async (files = []) => {

    const uploadedImages = [];

    try {

        for (const file of files) {

            const image = await uploadImage(file.buffer);

            uploadedImages.push(image);
        }

        return uploadedImages;

    } catch (error) {

        const cleanupResults = await Promise.allSettled(
            uploadedImages.map((image) =>
                deleteImage(image.publicId)
            )
        );

        cleanupResults.forEach((result, index) => {
            if (result.status === "rejected") {
                console.error(
                    "Image cleanup failed:",
                    uploadedImages[index].publicId
                );
            }
        });

        throw error;
    }
};