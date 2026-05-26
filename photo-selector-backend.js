// Photo Selection Web App - Backend
// Node.js + Express server for handling uploads, galleries, and selections
// Deploy to: Vercel, Heroku, Railway, or any Node.js host

import express from 'express';
import multer from 'multer';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';
import nodemailer from 'nodemailer';

const app = express();
app.use(cors());
app.use(express.json());

// Storage configuration
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const galleryDir = path.join(uploadsDir, req.galleryId);
    if (!fs.existsSync(galleryDir)) {
      fs.mkdirSync(galleryDir, { recursive: true });
    }
    cb(null, galleryDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
};

const upload = multer({ storage });

// Galleries metadata store (in production, use a database)
const galleries = new Map();

// Create a new gallery
app.post('/api/galleries', (req, res) => {
  const galleryId = uuid();
  const { clientEmail, clientName, projectName } = req.body;
  
  galleries.set(galleryId, {
    id: galleryId,
    clientEmail,
    clientName,
    projectName,
    createdAt: new Date(),
    images: [],
    selections: null,
    submitted: false
  });

  const shareUrl = `${process.env.APP_URL || 'http://localhost:3000'}/select/${galleryId}`;
  
  res.json({
    galleryId,
    shareUrl,
    message: `Share this link with your client: ${shareUrl}`
  });
});

// Upload images to gallery
app.post('/api/galleries/:galleryId/upload', (req, res, next) => {
  req.galleryId = req.params.galleryId;
  
  if (!galleries.has(req.galleryId)) {
    return res.status(404).json({ error: 'Gallery not found' });
  }

  upload.array('images')(req, res, (err) => {
    if (err) return next(err);
    
    const gallery = galleries.get(req.galleryId);
    const images = req.files.map((file, idx) => ({
      id: gallery.images.length + idx + 1,
      name: file.originalname,
      filename: file.filename,
      url: `/api/galleries/${req.galleryId}/images/${file.filename}`
    }));

    gallery.images = gallery.images.concat(images);
    galleries.set(req.galleryId, gallery);

    res.json({
      uploaded: images.length,
      total: gallery.images.length,
      images
    });
  });
});

// Get gallery info for client view
app.get('/api/galleries/:galleryId', (req, res) => {
  const gallery = galleries.get(req.params.galleryId);
  
  if (!gallery) {
    return res.status(404).json({ error: 'Gallery not found' });
  }

  // Return images with accessible URLs
  const imagesWithUrls = gallery.images.map(img => ({
    ...img,
    url: `/api/galleries/${req.params.galleryId}/images/${img.filename}`
  }));

  res.json({
    id: gallery.id,
    clientName: gallery.clientName,
    projectName: gallery.projectName,
    totalImages: gallery.images.length,
    images: imagesWithUrls,
    submitted: gallery.submitted
  });
});

// Serve image file
app.get('/api/galleries/:galleryId/images/:filename', (req, res) => {
  const filePath = path.join(uploadsDir, req.params.galleryId, req.params.filename);
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Image not found' });
  }

  res.sendFile(filePath);
});

// Submit selections
app.post('/api/galleries/:galleryId/submit', (req, res) => {
  const gallery = galleries.get(req.params.galleryId);
  
  if (!gallery) {
    return res.status(404).json({ error: 'Gallery not found' });
  }

  const { selectedImageIds, clientEmail } = req.body;

  if (selectedImageIds.length !== 25) {
    return res.status(400).json({ error: 'Must select exactly 25 images' });
  }

  const selectedImages = selectedImageIds.map(id => {
    const img = gallery.images.find(i => i.id === id);
    return img ? img.name : null;
  }).filter(Boolean);

  gallery.selections = selectedImages;
  gallery.submitted = true;
  gallery.submittedAt = new Date();
  gallery.submittedByEmail = clientEmail;
  galleries.set(req.params.galleryId, gallery);

  // Send notification email to photographer
  if (process.env.SMTP_HOST) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const emailBody = `
Your client ${gallery.clientName} has submitted their selections for "${gallery.projectName}"

Selected images (25 total):
${selectedImages.map((img, idx) => `${idx + 1}. ${img}`).join('\n')}

View the gallery: ${process.env.APP_URL}/select/${req.params.galleryId}
    `;

    transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.PHOTOGRAPHER_EMAIL,
      subject: `Selections submitted: ${gallery.projectName}`,
      text: emailBody
    });
  }

  res.json({
    success: true,
    message: 'Selections submitted successfully',
    selectedCount: selectedImages.length
  });
});

// Get selections (photographer view)
app.get('/api/galleries/:galleryId/selections', (req, res) => {
  const gallery = galleries.get(req.params.galleryId);
  
  if (!gallery) {
    return res.status(404).json({ error: 'Gallery not found' });
  }

  if (!gallery.submitted) {
    return res.status(400).json({ error: 'Selections not yet submitted' });
  }

  res.json({
    clientName: gallery.clientName,
    projectName: gallery.projectName,
    submittedAt: gallery.submittedAt,
    selections: gallery.selections,
    totalImages: gallery.images.length,
    selectedCount: gallery.selections.length
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Photo selector backend running on port ${PORT}`);
});
