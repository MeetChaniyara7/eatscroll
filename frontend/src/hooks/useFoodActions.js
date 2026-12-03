import toast from 'react-hot-toast'
import { toggleLike, toggleSave } from '../api/food'
import { getErrorMessage } from '../api/client'

// like / save logic shared by every page that shows reels (feed, search, ...)
// pass the page's setVideos, get back likeVideo and saveVideo to give to <ReelFeed />
export const useFoodActions = (setVideos) => {

    const likeVideo = async (item) => {
        try {
            const response = await toggleLike(item._id)

            // the backend sends "like" only when the food was liked (not unliked)
            if (response.data.like) {
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: true, likeCount: v.likeCount + 1 } : v))
            } else {
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: false, likeCount: v.likeCount - 1 } : v))
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    const saveVideo = async (item) => {
        try {
            const response = await toggleSave(item._id)

            // the backend sends "save" only when the food was saved (not unsaved)
            if (response.data.save) {
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: true, savesCount: v.savesCount + 1 } : v))
                toast.success("Saved")
            } else {
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: false, savesCount: v.savesCount - 1 } : v))
                toast.success("Removed from saved")
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return { likeVideo, saveVideo }
}
