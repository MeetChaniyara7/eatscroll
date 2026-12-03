// turns a date into short text like "just now", "5m", "3h", "2d"
export const timeAgo = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)

    if (seconds < 60) return "just now"

    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return minutes + "m"

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return hours + "h"

    const days = Math.floor(hours / 24)
    if (days < 7) return days + "d"

    // older than a week: show the date, e.g. "3 Dec"
    return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}
