import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'
import { getFoodItems } from '../../api/food'
import { getErrorMessage } from '../../api/client'
import { useFoodActions } from '../../hooks/useFoodActions'

const PAGE_SIZE = 5 // how many videos to load at a time

const Home = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)          // first page
    const [ isLoadingMore, setIsLoadingMore ] = useState(false) // next pages
    const [ nextCursor, setNextCursor ] = useState(null)        // null = no more pages
    const { likeVideo, saveVideo } = useFoodActions(setVideos)
    // Autoplay behavior is handled inside ReelFeed

    // first page
    useEffect(() => {
        getFoodItems(null, PAGE_SIZE)
            .then(response => {
                setVideos(response.data.foodItems)
                setNextCursor(response.data.nextCursor)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

    // next page: called by ReelFeed when the user scrolls near the end
    // useCallback keeps the same function between renders, so ReelFeed doesn't restart its observer for nothing
    const loadMore = useCallback(() => {
        if (!nextCursor || isLoadingMore) return // nothing left, or already loading

        setIsLoadingMore(true)
        getFoodItems(nextCursor, PAGE_SIZE)
            .then(response => {
                setVideos((prev) => [ ...prev, ...response.data.foodItems ]) // add to the end
                setNextCursor(response.data.nextCursor)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoadingMore(false))
    }, [ nextCursor, isLoadingMore ])

    return (
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            isLoading={isLoading}
            onEndReached={loadMore}
            isLoadingMore={isLoadingMore}
            emptyTitle="No dishes yet"
            emptyMessage="Restaurants haven't posted any videos yet. Check back soon!"
        />
    )
}

export default Home
