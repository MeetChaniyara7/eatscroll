import React, { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import '../../styles/create-food.css';
import { useNavigate } from 'react-router-dom';
import { createFood } from '../../api/food';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

// options for the category dropdown
const CATEGORIES = [ "Main course", "Street food", "Fast food", "Healthy", "Desserts", "Drinks", "Breakfast" ];

const MAX_DESCRIPTION_LENGTH = 300;
const MAX_VIDEO_SIZE_MB = 100; // same limit as the backend

const CreateFood = () => {
    const { account } = useAuth();
    const [ name, setName ] = useState('');
    const [ description, setDescription ] = useState('');
    const [ price, setPrice ] = useState('');
    const [ category, setCategory ] = useState('');
    const [ tags, setTags ] = useState('');
    const [ isVeg, setIsVeg ] = useState(''); // "" (not set), "true" (veg) or "false" (non-veg)
    const [ uploadProgress, setUploadProgress ] = useState(0); // 0 to 100 (%)
    const [ videoFile, setVideoFile ] = useState(null);
    const [ videoURL, setVideoURL ] = useState('');
    const [ fileError, setFileError ] = useState('');
    const [ submitError, setSubmitError ] = useState('');
    const [ isSubmitting, setIsSubmitting ] = useState(false);
    const fileInputRef = useRef(null);

    const navigate = useNavigate();

    useEffect(() => {
        if (!videoFile) {
            setVideoURL('');
            return;
        }
        const url = URL.createObjectURL(videoFile);
        setVideoURL(url);
        return () => URL.revokeObjectURL(url);
    }, [ videoFile ]);

    const onFileChange = (e) => {
        const file = e.target.files && e.target.files[ 0 ];
        if (!file) { setVideoFile(null); setFileError(''); return; }
        if (!file.type.startsWith('video/')) { setFileError('Please select a valid video file.'); return; }
        if (file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) { setFileError(`Video must be smaller than ${MAX_VIDEO_SIZE_MB} MB.`); return; }
        setFileError('');
        setVideoFile(file);
    };

    const onDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer?.files?.[ 0 ];
        if (!file) { return; }
        if (!file.type.startsWith('video/')) { setFileError('Please drop a valid video file.'); return; }
        if (file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) { setFileError(`Video must be smaller than ${MAX_VIDEO_SIZE_MB} MB.`); return; }
        setFileError('');
        setVideoFile(file);
    };

    const onDragOver = (e) => {
        e.preventDefault();
    };

    const openFileDialog = () => fileInputRef.current?.click();

    const onSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        formData.append('name', name);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category', category);
        formData.append('tags', tags);
        formData.append('isVeg', isVeg);
        formData.append("video", videoFile);

        setSubmitError('');
        setUploadProgress(0);
        setIsSubmitting(true);

        try {
            // the second argument updates the progress bar while uploading
            await createFood(formData, setUploadProgress)

            toast.success("Food uploaded!");
            navigate("/food-partner/" + account._id); // go to your store page to see the new food
        } catch (err) {
            // show the message sent by the backend, or a default one
            setSubmitError(getErrorMessage(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    // can't submit without name and video, or while uploading
    const isDisabled = useMemo(() => !name.trim() || !videoFile || isSubmitting, [ name, videoFile, isSubmitting ]);

    return (
        <div className="create-food-page">
            <div className="create-food-card">
                <header className="create-food-header">
                    <h1 className="create-food-title">Upload a dish</h1>
                    <p className="create-food-subtitle">Share a short video of your dish, give it a name, price and a description.</p>
                </header>

                <form className="create-food-form" onSubmit={onSubmit}>
                    <div className="field-group">
                        <label htmlFor="foodVideo">Food Video</label>
                        <input
                            id="foodVideo"
                            ref={fileInputRef}
                            className="file-input-hidden"
                            type="file"
                            accept="video/*"
                            onChange={onFileChange}
                        />

                        <div
                            className="file-dropzone"
                            role="button"
                            tabIndex={0}
                            onClick={openFileDialog}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFileDialog(); } }}
                            onDrop={onDrop}
                            onDragOver={onDragOver}
                        >
                            <div className="file-dropzone-inner">
                                <svg className="file-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M10.8 3.2a1 1 0 0 1 .4-.08h1.6a1 1 0 0 1 1 1v1.6h1.6a1 1 0 0 1 1 1v1.6h1.6a1 1 0 0 1 1 1v7.2a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.4a1 1 0 0 1 1-1h1.6V3.2a1 1 0 0 1 1-1h1.6a1 1 0 0 1 .6.2z" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M9 12.75v-1.5c0-.62.67-1 1.2-.68l4.24 2.45c.53.3.53 1.05 0 1.35L10.2 16.82c-.53.31-1.2-.06-1.2-.68v-1.5" fill="currentColor" />
                                </svg>
                                <div className="file-dropzone-text">
                                    <strong>Tap to upload</strong> or drag and drop
                                </div>
                                <div className="file-hint">MP4, WebM, MOV • Up to ~100MB</div>
                            </div>
                        </div>

                        {fileError && <p className="error-text" role="alert">{fileError}</p>}

                        {videoFile && (
                            <div className="file-chip" aria-live="polite">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                    <path d="M9 12.75v-1.5c0-.62.67-1 1.2-.68l4.24 2.45c.53.3.53 1.05 0 1.35L10.2 16.82c-.53.31-1.2-.06-1.2-.68v-1.5" />
                                </svg>
                                <span className="file-chip-name">{videoFile.name}</span>
                                <span className="file-chip-size">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</span>
                                <div className="file-chip-actions">
                                    <button type="button" className="btn-ghost" onClick={openFileDialog}>Change</button>
                                    <button type="button" className="btn-ghost danger" onClick={() => { setVideoFile(null); setFileError(''); }}>Remove</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {videoURL && (
                        <div className="video-preview">
                            <video className="video-preview-el" src={videoURL} controls playsInline preload="metadata" />
                        </div>
                    )}

                    <div className="field-group">
                        <label htmlFor="foodName">Name</label>
                        <input
                            id="foodName"
                            type="text"
                            placeholder="e.g., Spicy Paneer Wrap"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="create-food-row">
                        <div className="field-group">
                            <label htmlFor="foodPrice">Price (₹)</label>
                            <input
                                id="foodPrice"
                                type="number"
                                min="0"
                                placeholder="e.g., 199"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </div>

                        <div className="field-group">
                            <label htmlFor="foodCategory">Category</label>
                            <select id="foodCategory" value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option value="">Choose a category</option>
                                {CATEGORIES.map((item) => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="field-group">
                        <span className="field-label">Food type</span>
                        {/* two radio buttons styled as a switch */}
                        <div className="veg-toggle" role="radiogroup" aria-label="Food type">
                            <label className={`veg-toggle__option ${isVeg === 'true' ? 'is-active' : ''}`}>
                                <input type="radio" name="isVeg" value="true" checked={isVeg === 'true'} onChange={(e) => setIsVeg(e.target.value)} />
                                <span className="veg-mark is-veg" aria-hidden="true" /> Veg
                            </label>
                            <label className={`veg-toggle__option ${isVeg === 'false' ? 'is-active' : ''}`}>
                                <input type="radio" name="isVeg" value="false" checked={isVeg === 'false'} onChange={(e) => setIsVeg(e.target.value)} />
                                <span className="veg-mark is-nonveg" aria-hidden="true" /> Non-veg
                            </label>
                        </div>
                    </div>

                    <div className="field-group">
                        <label htmlFor="foodTags">Tags</label>
                        <input
                            id="foodTags"
                            type="text"
                            placeholder="e.g., spicy, veg, lunch"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                        />
                        <p className="small-note">Separate tags with commas.</p>
                    </div>

                    <div className="field-group">
                        <label htmlFor="foodDesc">Description</label>
                        <textarea
                            id="foodDesc"
                            rows={4}
                            maxLength={MAX_DESCRIPTION_LENGTH}
                            placeholder="Write a short description: ingredients, taste, spice level, etc."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        {/* character counter, turns orange near the limit */}
                        <p className={`char-counter ${description.length > MAX_DESCRIPTION_LENGTH - 30 ? 'is-near-limit' : ''}`}>
                            {description.length} / {MAX_DESCRIPTION_LENGTH}
                        </p>
                    </div>

                    {/* upload progress bar */}
                    {isSubmitting && (
                        <div className="upload-progress" role="progressbar" aria-valuenow={uploadProgress} aria-valuemin={0} aria-valuemax={100}>
                            <div className="upload-progress__bar">
                                <div className="upload-progress__fill" style={{ width: uploadProgress + "%" }} />
                            </div>
                            <span className="upload-progress__text">
                                {uploadProgress < 100 ? `Uploading... ${uploadProgress}%` : "Processing video..."}
                            </span>
                        </div>
                    )}

                    {submitError && <p className="error-text" role="alert">{submitError}</p>}

                    <div className="form-actions">
                        <button className="btn btn-primary" type="submit" disabled={isDisabled}>
                            {isSubmitting && <span className="spinner" aria-hidden="true" />}
                            {isSubmitting ? 'Uploading...' : 'Upload dish'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateFood;