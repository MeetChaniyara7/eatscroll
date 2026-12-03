// runs when no route matched the request
function notFoundMiddleware(req, res) {
    res.status(404).json({
        message: "Route not found"
    })
}


// runs when any route throws an error (Express 5 also catches errors from async functions)
function errorMiddleware(err, req, res, next) {

    console.log(err);

    // errors from multer (file upload), for example "File too large"
    if (err.name === "MulterError") {
        return res.status(400).json({
            message: err.message
        })
    }

    // use the status we set on the error, otherwise it's a server error (500)
    const status = err.status || 500

    // don't show internal server error details to the user
    const message = status === 500 ? "Something went wrong, please try again" : err.message

    res.status(status).json({
        message: message
    })
}

module.exports = {
    notFoundMiddleware,
    errorMiddleware
}
