import multer from "multer";

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

// Allowed image formats
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Validate file type
const fileFilter = (req, file, cb) => {

    if (!allowedMimeTypes.includes(file.mimetype)) {

        const error = new Error(
            "Only JPG, PNG and WebP images are allowed"
        );

        error.statusCode = 400;

        return cb(error);
    }

    cb(null, true);
};

// Configure Multer
const productUpload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 20,
        fields: 20,
        fieldSize: 256 * 1024,
        parts: 40
    }

});

// Main product and variant images
const uploadProductImages = productUpload.fields([
    {
        name: "images",
        maxCount: 5
    },
    {
        name: "variantImages",
        maxCount: 15
    }
]);

export default uploadProductImages;