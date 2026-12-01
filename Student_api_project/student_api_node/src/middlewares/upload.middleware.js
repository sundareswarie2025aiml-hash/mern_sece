const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();
const allowed_extensions = [".jpg", ".jpeg", ".png", ".webp"];

const file_filter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowed_mime_types = [
        "image/jpeg", 
        "image/png", 
        "image/webp"
    ];

    if (allowed_extensions.includes(extension) && 
       allowed_mime_types.includes(file.mimetype)) 
       {
        cb(null, true);
    } else {
        const error = new Error("Invalid file type. Only JPG, JPEG, PNG, and webp files are allowed.");
        error.statusCode = 400;
        cb(error, false);
    }
}; 

const upload = multer({
    storage: storage,
    //fileFilter: file_filter,
    limits: {
        fileSize: 2 * 1024 * 1024 ,// 2MB
        files : 1
    }, fileFilter: file_filter
});

module.exports = upload;
