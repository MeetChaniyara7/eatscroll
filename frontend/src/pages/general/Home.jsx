import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'
import { getFoodItems } from '../../api/food'
import { getErrorMessage } from '../../api/client'
import { useFoodActions } from '../../hooks/useFoodActions'

const PAGE_SIZE = 5 // how many videos to load at a time

// the tabs at the top of the feed
const FEED_TABS = [
    { key: "foryou", label: "For You" },
    { key: "following", label: "Following" },
    { key: "trending", label: "Trending" }
]

// empty message for each tab
const EMPTY_TEXT = {
    foryou: { title: "No dishes yet", message: "Restaurants haven't posted any videos yet. Check back soon!" },
    following: { title: "Nothing here yet", message: "Follow restaurants to see their newest dishes here.", action: { to: "/search", label: "Find restaurants" } },
    trending: { title: "Nothing trending yet", message: "Dishes with the most views will show up here." }
}

const Home = () => {
    const [ feed, setFeed ] = useState("foryou")                // which tab is open
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)          // first page
    const [ isLoadingMore, setIsLoadingMore ] = useState(false) // next pages
    const [ nextCursor, setNextCursor ] = useState(null)        // null = no more pages
    const { likeVideo, saveVideo } = useFoodActions(setVideos)
    // Autoplay behavior is handled inside ReelFeed

    // first page (again every time the tab changes)
    useEffect(() => {
        let isCurrentTab = true // becomes false if the user switches tab before the answer comes

        setIsLoading(true)
        setVideos([])
        getFoodItems(null, PAGE_SIZE, feed)
            .then(response => {
                if (!isCurrentTab) return // ignore the answer for a tab that is no longer open
                setVideos(response.data.foodItems)
                setNextCursor(response.data.nextCursor)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => { if (isCurrentTab) setIsLoading(false) })

        return () => { isCurrentTab = false }
    }, [ feed ])

    // next page: called by ReelFeed when the user scrolls near the end
    // useCallback keeps the same function between renders, so ReelFeed doesn't restart its observer for nothing
    const loadMore = useCallback(() => {
        if (!nextCursor || isLoadingMore) return // nothing left, or already loading

        setIsLoadingMore(true)
        getFoodItems(nextCursor, PAGE_SIZE, feed)
            .then(response => {
                setVideos((prev) => [ ...prev, ...response.data.foodItems ]) // add to the end
                setNextCursor(response.data.nextCursor)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoadingMore(false))
    }, [ nextCursor, isLoadingMore, feed ])

    return (
        <div className="home-feed">
            {/* For You / Following tabs on top of the videos */}
            <div className="feed-tabs" role="tablist" aria-label="Feed">
                {FEED_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={feed === tab.key}
                        className={`feed-tab ${feed === tab.key ? 'is-active' : ''}`}
                        onClick={() => setFeed(tab.key)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* key={feed}: a new tab starts with a fresh feed (scroll back to the top) */}
            <ReelFeed
                key={feed}
                items={videos}
                onLike={likeVideo}
                onSave={saveVideo}
                isLoading={isLoading}
                onEndReached={loadMore}
                isLoadingMore={isLoadingMore}
                emptyTitle={EMPTY_TEXT[ feed ].title}
                emptyMessage={EMPTY_TEXT[ feed ].message}
                emptyAction={EMPTY_TEXT[ feed ].action}
            />
        </div>
    )
}

export default Home
