const ImageKit = require("imagekit");

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

async function uploadFile(file, fileName) {
    const result = await imagekit.upload({
        file: file, // required
        fileName: fileName, // required
    })

    return result; // result.url is the file's link, result.fileId is needed to delete it later
}

// delete a file from ImageKit using the fileId we saved when uploading
async function deleteFile(fileId) {
    await imagekit.deleteFile(fileId)
}

module.exports = {
    uploadFile,
    deleteFile
}
