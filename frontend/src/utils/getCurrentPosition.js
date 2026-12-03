// asks the browser where the device is (the browser shows a "Allow location?" popup the first time)
// resolves with { latitude, longitude }, or rejects with a message that can be shown to the user
export const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Your browser can't share your location"))
            return
        }

        navigator.geolocation.getCurrentPosition(
            (position) => resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            }),
            (error) => {
                // error.code 1 = the user said "Block"
                if (error.code === 1) {
                    reject(new Error("Location permission was blocked. Allow it in your browser settings and try again."))
                } else {
                    reject(new Error("Could not find your location, please try again"))
                }
            },
            { enableHighAccuracy: true, timeout: 10000 }
        )
    })
}
