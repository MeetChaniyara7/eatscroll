import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'
import { getFoodItems, toggleLike, toggleSave } from '../../api/food'
import { getErrorMessage } from '../../api/client'

const Home = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    // Autoplay behavior is handled inside ReelFeed

    useEffect(() => {
        getFoodItems()
            .then(response => {
                setVideos(response.data.foodItems)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

    async function likeVideo(item) {
        try {
            const response = await toggleLike(item._id)

            // the backend sends "like" only when the food was liked (not unliked)
            if(response.data.like){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: true, likeCount: v.likeCount + 1 } : v))
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: false, likeCount: v.likeCount - 1 } : v))
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    async function saveVideo(item) {
        try {
            const response = await toggleSave(item._id)

            // the backend sends "save" only when the food was saved (not unsaved)
            if(response.data.save){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: true, savesCount: v.savesCount + 1 } : v))
                toast.success("Saved")
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: false, savesCount: v.savesCount - 1 } : v))
                toast.success("Removed from saved")
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return (
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            isLoading={isLoading}
            emptyTitle="No dishes yet"
            emptyMessage="Restaurants haven't posted any videos yet. Check back soon!"
        />
    )
}

export default Home
