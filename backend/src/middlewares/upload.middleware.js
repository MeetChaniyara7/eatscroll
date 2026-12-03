const multer = require('multer');


// for profile photos and banners: images only, max 5 MB, kept in memory until we send them to ImageKit
const uploadImage = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true)
        } else {
            const error = new Error("Only image files are allowed")
            error.status = 400
            cb(error)
        }
    }
})

module.exports = {
    uploadImage
}
