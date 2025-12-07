# 📋 TODOs - Music Match Project

## 🔥 COMPLEXITÉ CRITIQUE

### ✅ [P0] A. Cache SwipeSession pour performances /matches

**Fichier**: `backend/routes/matches.js` (ligne ~175)
**Description**: Implémenter le système de cache SwipeSession

-   Le modèle existe déjà avec scoreCache, isCacheValid(), getUnviewedProfilesByScore()
-   Réduira le temps de réponse de ~1200ms à ~50ms après premier chargement
-   **Effort**: 4h
-   **Impact**: 🔴 Critique - Performance

---

### ✅ [P1] B. Optimiser les appels Spotify API multiples

**Fichier**: `backend/lib/compatibilityScore.js` (ligne ~8)
**Description**: Actuellement 2 API calls par utilisateur pour chaque calcul de compatibilité

-   Avec 100 users → 200 appels Spotify par page de matches
-   **Solutions possibles**:
    1. Cacher les données musicales dans User model
    2. Background job pour refresh périodique (hebdomadaire)
    3. Utiliser SwipeSession scoreCache (lié au TODO A)
-   **Effort**: 2-3h (après implémentation du cache)
-   **Impact**: 🟡 Moyen - Performance en production

---

### ✅ [P3] C. Multiple useEffect pour sync refs

**Fichier**: `frontend/components/SwipeContainer.tsx` (ligne ~37)
**Description**: 3 useEffect séparés pour synchroniser refs avec state

-   Nécessaire pour éviter stale closures avec rn-swiper-list
-   **Alternatives**:
    1. useReducer pour gérer tout le state
    2. Changer de librairie swiper
    3. Garder tel quel - solution stable et bien documentée
-   **Effort**: 4h (si refactoring)
-   **Impact**: 🟢 Faible - Fonctionne correctement
-   **Recommandation**: ⏸️ Garder tel quel

---

### ✅ [P3] D. Logique métier cachée dans hook pre-save

**Fichier**: `backend/models/Match.js` (ligne ~35)
**Description**: Le calcul de overallStatus est fait automatiquement en pre-save hook

-   Difficile à tester, pas évident en lisant le code des routes
-   **Alternatives**:
    1. Méthode explicite: `match.calculateOverallStatus()`
    2. Virtual field Mongoose
    3. Garder le hook mais ajouter tests unitaires
-   **Effort**: 2h
-   **Impact**: 🟢 Faible - Fonctionne correctement
-   **Recommandation**: ⏸️ Ajouter tests uniquement

---

## 🐛 BUGS POTENTIELS

### ✅ [P0] F. Index MongoDB manquants sur Match

**Fichier**: `backend/models/Match.js` (ligne ~3)
**Description**: Queries utilisent $or sans index → full table scan

-   **Index à ajouter**:
    ```javascript
    matchSchema.index({ user1: 1, overallStatus: 1 });
    matchSchema.index({ user2: 1, overallStatus: 1 });
    matchSchema.index({ user1: 1, user2: 1 });
    ```
-   **Effort**: 30min
-   **Impact**: 🔴 Critique avec 10k+ matches
-   **Recommandation**: 🚨 Implémenter avant production

---

### ✅ [P1] A. Race condition sur pagination

**Fichier**: `frontend/components/SwipeContainer.tsx` (ligne ~128)
**Description**: 2 swipes rapides peuvent bypasser le flag prefetchInProgressRef

-   Flag set synchrone mais loadMatches() async
-   **Solutions**:
    1. Debounce sur handleIndexChange (200-300ms)
    2. Mutex/semaphore async
    3. State React au lieu de ref
    4. Déduplication dans loadMatches()
-   **Effort**: 2h
-   **Impact**: 🟡 Moyen - Rare mais possible
-   **Recommandation**: ⚠️ Implémenter debounce

---

### ✅ [P2] C. Token refresh sans fallback

**Fichier**: `backend/lib/spotifyRequest.js` (ligne ~62)
**Description**: Si refresh token expiré (90 jours), pas de récupération

-   Utilisateur voit "Spotify API error" sans moyen de se reconnecter
-   **Solutions**:
    1. Détecter expiration et retourner code erreur spécifique
    2. Frontend redirige vers /login automatiquement
    3. Background job pour refresh proactif
    4. Stocker expiry timestamp
-   **Effort**: 1h
-   **Impact**: 🟡 Moyen - Utilisateurs après 90 jours
-   **Recommandation**: ⚠️ Implémenter détection + redirect

---

### ✅ [P2] B. Comparaison ObjectId inconsistante

**Fichier**: `backend/routes/matches.js` (ligne ~274)
**Description**: Utilise `===` au lieu de `.equals()` pour comparer ObjectIds

-   Peut causer faux négatifs si mix ObjectId/String
-   **Fix**: Utiliser `.equals()` ou `.toString()` des deux côtés
-   **Effort**: 5min
-   **Impact**: 🟡 Faible - Fonctionne actuellement
-   **Recommandation**: ⚠️ Fix simple, faire maintenant

---

### ✅ [P3] D. overallStatus enum incomplet

**Fichier**: `backend/models/Match.js` (ligne ~35)
**Description**: Enum permet ["pending", "match", "refused"] mais hook assigne "notAnswered"

-   Causera erreur de validation si assigné manuellement
-   **Fix**: Ajouter "notAnswered" à l'enum
-   **Effort**: 5min
-   **Impact**: 🟢 Faible - N'arrive jamais actuellement
-   **Recommandation**: ✅ Fix simple

---

## 🗑️ CODE MORT

### ✅ [P2] SwipeSession model inutilisé

**Fichier**: `backend/models/SwipeSession.js`
**Description**: Modèle complet avec méthodes, utilisé uniquement dans reset-db.js

-   **Options**:
    1. ✅ Implémenter pour cache (TODO A ci-dessus)
    2. ❌ Supprimer complètement
-   **Décision**: ⏳ Dépend de l'implémentation du cache
-   **Effort**: 30min (suppression) ou 4h (implémentation)

---

## 📊 RÉCAPITULATIF PRIORITÉS

| Priorité | Fichier               | TODO                     | Effort | Impact   |
| -------- | --------------------- | ------------------------ | ------ | -------- |
| 🔴 P0    | Match.js              | Index MongoDB            | 30min  | Critique |
| 🔴 P0    | matches.js            | Cache SwipeSession       | 4h     | Critique |
| 🟡 P1    | SwipeContainer.tsx    | Race condition           | 2h     | Moyen    |
| 🟡 P1    | compatibilityScore.js | Optimiser API calls      | 2h     | Moyen    |
| 🟡 P2    | spotifyRequest.js     | Token refresh fallback   | 1h     | Moyen    |
| 🟡 P2    | matches.js            | Fix ObjectId comparison  | 5min   | Faible   |
| 🟢 P3    | Match.js              | Fix enum overallStatus   | 5min   | Faible   |
| 🟢 P3    | Match.js              | Tests pour pre-save hook | 2h     | Faible   |

**Total effort critique (P0)**: ~4h30
**Total effort recommandé (P0-P2)**: ~9h40

---

## 📝 Notes

-   Tous les TODOs ont été ajoutés dans le code source avec explications détaillées
-   Chercher `TODO:` dans le projet pour les retrouver
-   Les priorités sont basées sur impact utilisateur et scalabilité
-   Recommandation: Commencer par les P0 avant mise en production
