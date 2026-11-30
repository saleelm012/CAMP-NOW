import { deleteImage } from "../services/imageService.js";

export const cleanupImages = async (publicIds = []) => {

    const uniqueIds = [...new Set(publicIds)];

    const results = await Promise.allSettled(
        uniqueIds.map(id => deleteImage(id))
    );

    results.forEach((result, index) => {

        if (result.status === "rejected") {
            console.error(
                "Image cleanup failed:",
                uniqueIds[index]
            );
        }
    });
};

export const cleanupFailedWrite = async (
    images,
    error,
    writeStarted
) => {

    const definiteFailure =
        !writeStarted ||
        error.name === "ValidationError" ||
        error.name === "VersionError" ||
        error.code === 11000;

    if (definiteFailure) {

        await cleanupImages(
            images.map(image => image.publicId)
        );

        return;
    }

    console.warn(
        "Image cleanup deferred: Database write result uncertain",
        images.map(image => image.publicId)
    );
};