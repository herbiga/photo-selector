// Photo Selection Web App - Photographer Control Panel
// Dashboard for creating galleries and viewing selections

import React, { useState } from 'react';

export const PhotographerDashboard = () => {
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [gallery, setGallery] = useState(null);
  const [selections, setSelections] = useState(null);
  const [viewingSelections, setViewingSelections] = useState(null);

  const createGallery = async () => {
    if (!projectName || !clientName || !clientEmail) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const res = await fetch('/api/galleries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName, clientName, clientEmail })
      });

      const data = await res.json();
      setGallery(data);
    } catch (err) {
      alert('Error creating gallery: ' + err.message);
    }
  };

  const handleImageUpload = async (e) => {
    if (!gallery) {
      alert('Create a gallery first');
      return;
    }

    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));

    try {
      const res = await fetch(`/api/galleries/${gallery.galleryId}/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      setImages(prev => [...prev, ...data.images]);
      alert(`Uploaded ${data.uploaded} images (${data.total} total)`);
    } catch (err) {
      alert('Error uploading: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const checkSelections = async () => {
    try {
      const res = await fetch(`/api/galleries/${gallery.galleryId}/selections`);
      const data = await res.json();
      setViewingSelections(data);
    } catch (err) {
      alert('Selections not yet submitted');
    }
  };

  const downloadSelectionsList = () => {
    if (!viewingSelections) return;

    const csv = [
      ['Project', viewingSelections.projectName],
      ['Client', viewingSelections.clientName],
      ['Submitted', new Date(viewingSelections.submittedAt).toLocaleDateString()],
      ['Total Images', viewingSelections.totalImages],
      ['Selected Count', viewingSelections.selectedCount],
      [''],
      ['Selected Images:'],
      ...viewingSelections.selections.map((img, idx) => [idx + 1, img])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selections-${viewingSelections.projectName}.csv`;
    a.click();
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <h1>Photo Selection Manager</h1>

      {!gallery ? (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h2>Create Gallery</h2>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Project Name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., 'Wedding Day', 'Product Shoot'"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Client Name
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client's name"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Client Email
            </label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@email.com"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            onClick={createGallery}
            style={{
              padding: '10px 20px',
              backgroundColor: '#0066cc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Create Gallery
          </button>
        </div>
      ) : (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
          <h2>Gallery Created!</h2>
          <p><strong>Project:</strong> {gallery.projectName}</p>
          <p><strong>Client:</strong> {gallery.clientName}</p>

          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#e6f2ff',
            borderRadius: '4px',
            border: '1px solid #0066cc',
            marginBottom: '1rem'
          }}>
            <p style={{ marginTop: 0, fontWeight: '500' }}>Share this link with your client:</p>
            <code style={{
              display: 'block',
              padding: '10px',
              backgroundColor: 'white',
              borderRadius: '4px',
              overflow: 'auto',
              fontSize: '12px',
              wordBreak: 'break-all'
            }}>
              {gallery.shareUrl}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(gallery.shareUrl)}
              style={{
                marginTop: '8px',
                padding: '6px 12px',
                backgroundColor: '#0066cc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Copy link
            </button>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Upload Images</h3>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              style={{ marginBottom: '1rem' }}
            />
            {uploading && <p>Uploading...</p>}
            {images.length > 0 && <p>{images.length} images uploaded</p>}
          </div>

          <button
            onClick={checkSelections}
            style={{
              padding: '10px 20px',
              backgroundColor: '#00cc66',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              marginRight: '10px'
            }}
          >
            Check for Selections
          </button>

          {viewingSelections && (
            <div style={{ marginTop: '2rem', padding: '1.5rem', border: '2px solid #00cc66', borderRadius: '8px' }}>
              <h3 style={{ color: '#00cc66', marginTop: 0 }}>✓ Selections Received!</h3>
              <p><strong>Client:</strong> {viewingSelections.clientName}</p>
              <p><strong>Selected:</strong> {viewingSelections.selectedCount} / 25 images</p>
              <p><strong>Submitted:</strong> {new Date(viewingSelections.submittedAt).toLocaleDateString()}</p>

              <div style={{ marginTop: '1rem', maxHeight: '300px', overflowY: 'auto', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '4px', fontSize: '13px' }}>
                {viewingSelections.selections.map((img, idx) => (
                  <div key={idx}>{idx + 1}. {img}</div>
                ))}
              </div>

              <button
                onClick={downloadSelectionsList}
                style={{
                  marginTop: '1rem',
                  padding: '10px 20px',
                  backgroundColor: '#0066cc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Download as CSV
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PhotographerDashboard;
