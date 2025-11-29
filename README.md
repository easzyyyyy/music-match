# Music Match App

App de rencontre musicale avec Expo (frontend) et Express (backend) + Spotify.

## Structure

frontend/  - Expo app  
backend/   - Express server

## Lancer le projet

### Backend
cd backend  
npm install  
Créer un `.env` avec vos clés Spotify et MongoDB  
npm start

### Frontend
cd frontend  
npm install  
npm start  
Scanner le QR code avec Expo Go ou utiliser un émulateur

## Notes
- Backend gère login Spotify et stocke les goûts musicaux
- Frontend récupère les données via le backend
- Ne jamais partager vos clés ou credentials
