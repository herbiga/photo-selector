// Photo Selection Web App - Frontend Component
// React-based client interface

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

export const PhotoSelector = () => {
  const { galleryId } = useParams();
  const [gallery, setGallery] = useState(null);
  const [selectedImages, setSelectedImages] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(null);
  const [clientEmail, setClientEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const MAX_SELECTIONS = 25;

  // Load gallery
  useEffect(() => {
    const loadGallery = async () => {
      try {
        const res = await fetch(`/api/galleries/${galleryId}`);
        if (!res.ok) throw new Error('Gallery not found');
        const data = await res.json();
        setGallery(data);
        if (data.submitted) {
          setSubmitted(true);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadGallery();
  }, [galleryId]);

  const toggleSelection = (imageId) => {
    const newSelected = new Set(selectedImages);
    if (newSelected.has(imageId)) {
      newSelected.delete(imageId);
    } else if (newSelected.size < MAX_SELECTIONS) {
      newSelected.add(imageId);
    }
    setSelectedImages(newSelected);
  };

  const handleSubmit = async () => {
    if (selectedImages.size !== MAX_SELECTIONS) {
      alert(`Please select exactly ${MAX_SELECTIONS} images`);
      return;
    }

    if (!clientEmail.trim()) {
      alert('Please enter your email address');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/galleries/${galleryId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedImageIds: Array.from(selectedImages),
          clientEmail
        })
      });

      if (!res.ok) throw new Error('Failed to submit selections');
      
      setSubmitted(true);
      alert('Your selections have been submitted successfully!');
    } catch (err) {
      alert('Error submitting selections: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Clear all selections?')) {
      setSelectedImages(new Set());
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading gallery...</div>;
  }

  if (error) {
    return <div style={{ padding: '2rem', color: 'red' }}>{error}</div>;
  }

  if (submitted) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Thank you!</h2>
        <p>Your selections have been submitted. The photographer will be in touch soon with the edited images.</p>
      </div>
    );
  }

  if (!gallery) return null;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1>{gallery.projectName}</h1>
        <p style={{ color: '#666' }}>Hi {gallery.clientName}, please select your 25 favorite images</p>
        <p style={{ color: '#999', fontSize: '14px' }}>{gallery.totalImages} total images</p>
      </div>

      {/* Selection Counter */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        padding: '1rem',
        backgroundColor: '#f0f0f0',
        borderRadius: '8px'
      }}>
        <span style={{ fontSize: '16px', fontWeight: '500' }}>
          Selected: <span style={{ color: '#0066cc', fontSize: '18px' }}>{selectedImages.size}</span> / {MAX_SELECTIONS}
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleClearAll}
            style={{
              padding: '8px 16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              backgroundColor: 'white',
              cursor: 'pointer'
            }}
          >
            Clear all
          </button>
          <button
            onClick={handleSubmit}
            disabled={selectedImages.size !== MAX_SELECTIONS || submitting}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: selectedImages.size === MAX_SELECTIONS ? '#0066cc' : '#ccc',
              color: 'white',
              cursor: selectedImages.size === MAX_SELECTIONS && !submitting ? 'pointer' : 'not-allowed',
              fontWeight: '500'
            }}
          >
            {submitting ? 'Submitting...' : 'Submit selections'}
          </button>
        </div>
      </div>

      {/* Email input */}
      {selectedImages.size === MAX_SELECTIONS && (
        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
            Your email address (so we can confirm receipt):
          </label>
          <input
            type="email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="your@email.com"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>
      )}

      {/* Gallery Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: '12px',
        marginBottom: '2rem'
      }}>
        {gallery.images.map((image) => {
          const isSelected = selectedImages.has(image.id);
          return (
            <div
              key={image.id}
              onClick={() => toggleSelection(image.id)}
              style={{
                position: 'relative',
                aspectRatio: '1',
                cursor: 'pointer',
                borderRadius: '8px',
                overflow: 'hidden',
                border: isSelected ? '3px solid #0066cc' : '2px solid #ddd',
                backgroundColor: '#f0f0f0',
                transition: 'all 0.2s'
              }}
            >
              <img
                src={image.url}
                alt={image.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0, 102, 204, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px'
                }}>
                  ✓
                </div>
              )}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenIndex(gallery.images.indexOf(image));
                }}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Full screen
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Modal */}
      {fullscreenIndex !== null && (
        <div
          onClick={() => setFullscreenIndex(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          <img
            src={gallery.images[fullscreenIndex].url}
            alt="fullscreen"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '90vw', maxHeight: '70vh', objectFit: 'contain' }}
          />
          <div style={{ display: 'flex', gap: '12px', color: 'white' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (fullscreenIndex > 0) setFullscreenIndex(fullscreenIndex - 1);
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              ← Previous
            </button>
            <span style={{ padding: '8px 0', minWidth: '100px', textAlign: 'center' }}>
              {fullscreenIndex + 1} / {gallery.images.length}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (fullscreenIndex < gallery.images.length - 1) setFullscreenIndex(fullscreenIndex + 1);
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Next →
            </button>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>Click to close</p>
        </div>
      )}
    </div>
  );
};

export default PhotoSelector;
