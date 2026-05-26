# Photo Selection Web App - Setup & Deployment Guide

A web application for photographers to share 100 images with clients who select exactly 25 for editing.

## Features
- Photographer creates a gallery with client details
- Uploads up to 100+ images
- Generates a unique, shareable link for client
- Client views grid, can fullscreen each image
- Client selects exactly 25 images (enforced limit)
- Client submits with email address
- Photographer receives notification and downloads selection list as CSV

---

## Quick Start (Local Development)

### 1. Install dependencies

```bash
npm install express multer cors uuid nodemailer dotenv
npm install -D @vitejs/plugin-react vite
```

### 2. Create `.env` file

```env
# Server
PORT=3001
NODE_ENV=development
APP_URL=http://localhost:3000

# Optional: Email notifications (leave blank to skip)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com
PHOTOGRAPHER_EMAIL=you@example.com
```

### 3. Run backend

```bash
node photo-selector-backend.js
```

Backend runs on `http://localhost:3001`

### 4. Run frontend (in another terminal)

If using Vite:
```bash
vite
```

Frontend runs on `http://localhost:3000`

---

## Deployment Options

### Option A: Vercel (Recommended - Free tier)

1. Push code to GitHub
2. Connect repo to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

**Note**: Vercel serverless has file system limitations. Use a cloud storage service:
- **AWS S3**: Simple Storage Service
- **Cloudinary**: Image hosting platform
- **Firebase Storage**: Google's cloud storage

Modify backend to use S3 or Cloudinary instead of local disk.

### Option B: Railway.app

1. Push to GitHub
2. Connect repo to Railway
3. Railway auto-deploys
4. Set env vars in dashboard

Free tier: **$5/month credits**, sufficient for low-traffic use.

### Option C: Heroku (Legacy but still works)

1. Create Heroku account
2. Install Heroku CLI
3. `heroku login`
4. `heroku create your-app-name`
5. `git push heroku main`

Free tier discontinued, but cheapest paid option is $7/month.

### Option D: Self-hosted (DigitalOcean, Linode, AWS EC2)

Get a virtual machine (~$5-10/month), SSH in, clone repo, install Node, run with PM2 for persistence.

---

## Email Notifications (Optional)

When client submits selections, photographer gets notified.

### Gmail setup:
1. Enable 2-factor authentication on Gmail account
2. Generate "App password" (16 characters)
3. Use app password in `SMTP_PASS`

### Other providers:
- **SendGrid**: `smtp.sendgrid.net:587` (use `apikey` as user)
- **AWS SES**: `email-smtp.{region}.amazonaws.com`
- **Mailgun**: `smtp.mailgun.org`

---

## API Endpoints

### Photographer
- `POST /api/galleries` - Create new gallery
- `POST /api/galleries/:id/upload` - Upload images
- `GET /api/galleries/:id/selections` - View client selections

### Client
- `GET /api/galleries/:id` - View gallery & images
- `POST /api/galleries/:id/submit` - Submit 25 selections

### Public
- `GET /api/galleries/:id/images/:filename` - Download image
- `GET /health` - Health check

---

## Production Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Set secure CORS origins (not `*`)
- [ ] Use database instead of in-memory Map for galleries (PostgreSQL, MongoDB)
- [ ] Implement image storage on S3 or cloud (not local disk)
- [ ] Add rate limiting on upload endpoint
- [ ] Add authentication for photographer dashboard
- [ ] Set up monitoring & error logging
- [ ] Implement image resizing for thumbnails
- [ ] Add request validation & sanitization
- [ ] Set up automated backups

---

## File Structure

```
photo-selector/
├── photo-selector-backend.js    # Node/Express server
├── photo-selector-frontend.jsx  # React client component
├── photo-selector-dashboard.jsx # Photographer control panel
├── .env                         # Environment variables (don't commit)
├── .env.example                 # Template (commit this)
├── package.json
└── uploads/                     # Generated folder for images (local only)
```

---

## Troubleshooting

**"Images not loading"**
- Check CORS settings
- Verify upload directory permissions
- Check file path in response

**"Email notifications not working"**
- Test SMTP credentials separately
- Check firewall/port 465
- Verify "App password" (not regular password for Gmail)

**"Selections show as submitted but not loading"**
- Verify gallery ID is correct
- Check browser console for errors
- Restart backend server

---

## Customization

### Change selection limit (from 25)
Edit both frontend and backend:
- Frontend: `const MAX_SELECTIONS = 25;`
- Backend: Form validation in `/submit` endpoint

### Add watermarks to gallery
Modify frontend to overlay photographer credit on thumbnails.

### Custom email template
Edit the email body in backend `POST /submit` endpoint.

### Branding
Replace project name/colors in dashboard and client views.

---

## Security Considerations

- Don't expose photographer email in client view
- Validate file uploads (check MIME type, size)
- Implement rate limiting to prevent spam submissions
- Use unique gallery IDs (UUID) - not sequential
- Add CSRF protection if adding user accounts
- Sanitize image filenames

---

## Support

For issues or feature requests, refer to the inline code comments.

Common integrations:
- **Zapier**: Trigger when selections submitted
- **IFTTT**: Send Slack/Discord notification
- **Make.com**: Workflow automation on submission
