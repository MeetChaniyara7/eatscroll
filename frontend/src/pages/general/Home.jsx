import React, { useEffect, useState } from 'react'
import axios from 'axios';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'

const Home = () => {
    const [ videos, setVideos ] = useState([])
    // Autoplay behavior is handled inside ReelFeed

    useEffect(() => {
        axios.get("http://localhost:3000/api/food", { withCredentials: true })
            .then(response => {
                setVideos(response.data.foodItems)
            })
            .catch(() => { /* noop: Phase 2 will redirect to login when not logged in */ })
    }, [])

    async function likeVideo(item) {
        try {
            const response = await axios.post("http://localhost:3000/api/food/like", { foodId: item._id }, {withCredentials: true})

            // the backend sends "like" only when the food was liked (not unliked)
            if(response.data.like){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: true, likeCount: v.likeCount + 1 } : v))
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isLiked: false, likeCount: v.likeCount - 1 } : v))
            }
        } catch {
            // noop: toasts come in Phase 2
        }
    }

    async function saveVideo(item) {
        try {
            const response = await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, { withCredentials: true })

            // the backend sends "save" only when the food was saved (not unsaved)
            if(response.data.save){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: true, savesCount: v.savesCount + 1 } : v))
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, isSaved: false, savesCount: v.savesCount - 1 } : v))
            }
        } catch {
            // noop: toasts come in Phase 2
        }
    }

    return (
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            emptyMessage="No videos available."
        />
    )
}

export default Home
