import React, { useEffect, useState } from 'react'
import '../../styles/reels.css'
import toast from 'react-hot-toast'
import ReelFeed from '../../components/ReelFeed'
import { getSavedFoods, toggleSave } from '../../api/food'
import { getErrorMessage } from '../../api/client'

const Saved = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)

    useEffect(() => {
        getSavedFoods()
            .then(response => {
                const savedFoods = response.data.savedFoods.map((item) => ({
                    _id: item.food._id,
                    name: item.food.name,
                    video: item.food.video,
                    description: item.food.description,
                    price: item.food.price,
                    category: item.food.category,
                    isVeg: item.food.isVeg,
                    likeCount: item.food.likeCount,
                    savesCount: item.food.savesCount,
                    commentsCount: item.food.commentsCount,
                    isSaved: true, // everything on this page is saved
                    foodPartner: item.food.foodPartner,
                }))
                setVideos(savedFoods)
            })
            .catch((err) => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

    const removeSaved = async (item) => {
        try {
            await toggleSave(item._id)
            // remove the food from this page
            setVideos((prev) => prev.filter((v) => v._id !== item._id))
            toast.success("Removed from saved")
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return (
        <ReelFeed
            items={videos}
            onSave={removeSaved}
            isLoading={isLoading}
            emptyTitle="Nothing saved yet"
            emptyMessage="Tap the bookmark on any dish to keep it here for later."
            emptyAction={{ to: "/feed", label: "Explore dishes" }}
        />
    )
}

export default Saved
