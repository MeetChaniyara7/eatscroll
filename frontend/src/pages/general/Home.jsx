import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'
import { getFoodItems } from '../../api/food'
import { getErrorMessage } from '../../api/client'
import { useFoodActions } from '../../hooks/useFoodActions'

const Home = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    const { likeVideo, saveVideo } = useFoodActions(setVideos)
    // Autoplay behavior is handled inside ReelFeed

    useEffect(() => {
        getFoodItems()
            .then(response => {
                setVideos(response.data.foodItems)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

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
