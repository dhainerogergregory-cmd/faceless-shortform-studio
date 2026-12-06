# Plan technique — ViralAI Studio autonome

## 1. État vérifié du projet

### Déjà implémenté
- TanStack Start, identité visuelle et PWA existants : manifeste, icônes et aide à l’installation.
- Authentification réelle, espace client et compte administrateur confirmé.
- Quatre tables (`orders`, `order_files`, `payment_settings`, `user_roles`) avec RLS activé ; lectures propriétaire/admin et écritures administrateur contrôlées côté serveur.
- Deux espaces de fichiers privés, limités à 50 Mo par fichier ; liens signés de cinq minutes.
- Virement manuel, référence de commande, déclaration du client et validation du paiement réservée à l’administrateur.
- Gestion actuelle des statuts et livraison par lien ou fichier privé.
- Aucune commande enregistrée actuellement : la nouvelle grille peut donc remplacer proprement l’ancienne sans migration de commandes historiques.

### Pas encore implémenté
- Aucun appel IA, assistant, script, storyboard, génération vidéo, voix off, sous-titres ou montage automatique dans le code.
- Aucun abonnement, cycle mensuel, quota, compteur de coût, file de tâches, webhook ou route de traitement automatisé.
- Aucun connecteur externe configuré. Seuls les secrets gérés `LOVABLE_API_KEY` et `LOVABLE_CRON_SECRET` existent.
- Le workspace est actuellement sur le plan Free : 4 crédits IA inclus par mois et 20 crédits Cloud mensuels, puis dépendance aux crédits réellement disponibles. Cela ne suffit pas à ouvrir commercialement la génération proposée.

## 2. Choix et limites à valider

- **Mois = période glissante de 30 jours**, plus simple et équitable pour une activation manuelle. Free se renouvelle sans paiement ; Creator et Pro expirent sans prélèvement automatique puis repassent en Free.
- **Une vidéo décomptée = une vidéo finale livrée**. Les modifications du script/storyboard avant génération restent dans les limites anti-abus. Une retouche de montage sans nouvelle génération est incluse ; toute régénération IA coûteuse consomme un quota selon un barème à valider après le pilote.
- **Brouillons 360p, résultat final 720p** au départ. La 1080p reste une option ultérieure après calcul de marge.
- Les offres et quotas restent **provisoires et non publiés comme rentables** avant le rapport de coûts réels.
- Aucun changement ne sera publié automatiquement : le site public reste sur l’ancienne version jusqu’à validation explicite.

## 3. Services et clés nécessaires

| Besoin | Solution proposée | Action externe |
|---|---|---|
| Assistant, script et storyboard | `openai/gpt-6-astra` via Lovable AI Gateway, réponses structurées et streaming | Aucune clé OpenAI/Google séparée |
| Clips IA | `google/gemini-omni-1.2-flash` via Gateway ; clips de 3 à 15 s, assemblage pour 20/30 s | Catalogue disponible, mais aucun appel n’a encore été testé |
| Voix off | `google/gemini-3.1-flash-tts-preview` | Aucune clé séparée ; mesurer les tokens audio réels |
| Sous-titres | Timing du script pour la voix générée ; `openai/gpt-transcribe` pour les clips importés parlés | Aucune clé séparée |
| Montage MP4, filigrane, transitions, mixage et sous-titres incrustés | **Shotstack**, en paiement à l’usage pour le pilote | Compte Shotstack et `SHOTSTACK_API_KEY` à ajouter dans **Project Settings → Secrets** |
| Musique | Bibliothèque dont la licence couvre explicitement les vidéos de clients et l’usage automatisé ; Lyria seulement après validation juridique de ses conditions | Contrat/licence à choisir ; clé seulement si une API musicale est retenue |
| Tâches et rappels | Routes TanStack authentifiées, webhook Shotstack et planificateur Cloud géré | Aucun nouveau service pour les notifications internes ; e-mail seulement dans une phase ultérieure |

Le backend serverless ne peut pas exécuter FFmpeg comme un serveur classique : un service de rendu externe est donc indispensable pour un montage fiable sur mobile et en production. Shotstack est recommandé pour commencer sans abonnement fixe ; un serveur FFmpeg dédié ne sera envisagé qu’à volume suffisant.

La musique générée ne sera pas présentée comme « libre de droits » sans preuve. Chaque piste conservera sa source, sa licence, sa date et ses conditions ; la bibliothèque commerciale devra autoriser la production pour des clients, pas seulement les chaînes personnelles du propriétaire.

## 4. Architecture de données et sécurité

Nouvelles tables, toutes avec RLS, grants minimaux et index propriétaire/date :

- `subscription_periods` : utilisateur, formule, début/fin, statut, référence de virement, vérification administrateur ; une seule période active par utilisateur.
- `conversations` et `conversation_messages` : historique privé de l’assistant, rôle, contenu et métadonnées techniques minimales.
- `video_projects` : brief, plateforme, durée, formule et filigrane figés à la création, script/storyboard JSON, état et version courante.
- `media_assets` : fichiers importés ou générés, chemin privé, type, taille, durée, provenance et licence.
- `video_versions` : aperçu, MP4 final, miniature, sous-titres, numéro de version et présence du filigrane.
- `generation_jobs` : type, état, fournisseur, identifiant distant, clé d’idempotence, bail d’exécution, tentatives, coûts estimés/réels et erreur sûre.
- `usage_ledger` : réservation de quota, consommation, restitution après échec et coût par opération, rattachés à une période.
- `ai_controls` : pause globale, plafonds de dépense et motif ; `admin_audit_log` pour activations, ajustements et relances.

Nouveaux buckets privés `project-media` et `video-renders`, chemins `{user_id}/{project_id}/...`. Les politiques reprendront le modèle actuel : propriétaire ou rôle admin vérifié par `has_role`, aucun accès anonyme. Les webhooks publics valideront le corps, utiliseront un jeton de rappel secret puis **revérifieront le rendu auprès de Shotstack** avant toute écriture. Les fichiers et réponses privées auront des URL signées courtes et aucune mise en cache partagée.

L’ancien enum `order_plan` et toutes les mentions Starter/9 €/19 €/29 € seront supprimés du catalogue, des pages publiques, formulaires, tests, CGV et descriptions PWA. Si des commandes apparaissaient avant l’implémentation, elles seraient archivées sans réafficher Starter commercialement.

## 5. Parcours client et traitement vidéo

1. Tableau de bord mobile : formule, vidéos restantes, date de fin, projets et tâches.
2. Assistant façon ChatGPT : conversation persistée, import de photos/clips, questions de clarification, script et storyboard modifiables.
3. Bouton explicite **Générer** : durée, résolution, filigrane et quota estimé affichés avant confirmation ; jamais de génération au simple affichage d’une page.
4. Transaction serveur atomique : vérification du compte, de la période, du quota, du plafond de dépense et des limites anti-abus ; réservation avant tout appel payant.
5. Pipeline asynchrone : préparation des médias → clips IA ou rushes → voix → sous-titres → musique autorisée → montage Shotstack → contrôle du fichier → stockage privé.
6. Suivi `en file / génération / montage / prêt / échec / suspendu`, historique des versions, prévisualisation et téléchargement signé.
7. Demande de modification depuis la conversation ; nouvelle version sans écraser l’ancienne. En cas d’échec technique confirmé non facturé, restitution du quota ; aucun renvoi automatique après un résultat inconnu.

La file utilisera une clé d’idempotence unique, un bail à expiration, un lot borné et un verrou anti-exécution simultanée. Les webhooks seront privilégiés ; une réconciliation horaire bornée (24 exécutions/jour maximum) servira uniquement de secours. Une erreur 402/403 suspendra les appels et alertera l’admin ; les 429 seront différés ; un refus de contenu terminera la tâche sans contournement.

## 6. Offres, quotas et virement manuel

| Offre | Prix | Quota provisoire | Durée | Filigrane |
|---|---:|---:|---:|---|
| Free | 0 € | 2 vidéos / 30 jours | 15 s | ViralAI |
| Creator | 9,99 € | 4 vidéos / 30 jours | 20 s | Non |
| Pro | 19,99 € | 10 vidéos / 30 jours | 30 s | Non |

- Free s’active après inscription/confirmation, sans afficher de coordonnées bancaires, avec quotas et limites serveur.
- Pour Creator/Pro, le client demande une période, effectue le virement avec une référence, puis signale son virement. L’administrateur vérifie la banque et active exactement 30 jours ; aucun statut payé sans cette action.
- Renouvellement entièrement manuel, rappel interne avant expiration, historique des périodes et retour en Free à l’échéance. Aucun Stripe, PayPal, prélèvement ou recharge automatique.
- Limites initiales proposées : un traitement vidéo actif par utilisateur, concurrence globale bornée, quotas de messages et de fichiers, durée/taille contrôlées côté serveur. Les valeurs définitives seront réglables par l’admin après le pilote.

## 7. Coûts et anti-dépassement

Catalogue Gateway vérifié le 6 décembre 2026. Omni facture la vidéo à `0,000048` crédit/token ; Google indique 5 792 tokens/s en 720p. Le tableau couvre **uniquement la vidéo générée**, hors entrées, assistant, voix, musique, montage, stockage, bande passante et retouches. Les limites 3–15 s et la tarification par tokens sont documentées par Google [1](https://ai.google.dev/gemini-api/docs/models/gemini-omni-flash).

| Offre | Coût théorique 720p / vidéo | Coût du quota complet / client |
|---|---:|---:|
| Free | 4,17024 crédits | 8,34048 crédits |
| Creator | 5,56032 crédits | 22,24128 crédits |
| Pro | 8,34048 crédits | 83,40480 crédits |

En 360p, les quotas complets tombent respectivement à 2,78064, 7,41504 et 27,80640 crédits. À titre de comparaison, Lyria Clip ajoute 0,16 crédit par musique ; un échange assistant de 2 000 tokens entrants et 1 000 sortants coûte 0,28 crédit ; la transcription coûte 0,0003 crédit/seconde. La voix off sera mesurée sur des exemples réels.

Shotstack annonce 10 $ pour 50 minutes à l’usage, ou 39 $/mois pour 250 minutes ; stockage et bande passante sont plafonnés selon l’offre [1](https://shotstack.io/pricing/). Le pilote utilisera le paiement à l’usage. Lovable Cloud facture base, stockage, réseau et calcul à la consommation ; aucun prix fixe par vidéo ne sera inventé. Le stockage restera facturé tant que les fichiers existent, d’où la suppression planifiée 90 jours après livraison.

Avant chaque appel : estimation et réservation du coût, plafond journalier/mensuel global et par utilisateur, blocage si le budget projeté est dépassé. L’admin verra coûts estimés **et** coûts réels séparément, tokens, durée, modèle, rendu, stockage, taux d’échec et marge calculée en euros à partir du taux de crédit applicable. Aucune marge ne sera affirmée avant réconciliation avec **More → Usage**.

## 8. Administration, tests et publication

Nouveaux onglets admin : utilisateurs/périodes, quotas et blocages, tâches avec reprise contrôlée, coûts IA/rendu/Cloud, stockage et paramètres de virement. Toute action privilégiée sera auditée et vérifiée côté serveur.

### Étapes de réalisation
1. **Prototype privé mesuré** : SDK Gateway, un clip 15 s en 360p/720p, voix, transcription, musique test et rendu Shotstack sandbox ; aucun affichage public de réussite avant ces essais.
2. Schéma, RLS, buckets, quotas transactionnels et nouvelle grille dans toutes les pages et textes légaux.
3. Assistant, projets, imports, scripts/storyboards et historique.
4. File de génération/montage, webhooks, versions, prévisualisation et téléchargement.
5. Activation manuelle des périodes, administration des coûts et anti-abus.
6. Pilote fermé avec utilisateurs de test, rapport de coûts et validation du propriétaire.

### Validations obligatoires
- Tests unitaires : prix exacts, durées, filigrane Free, quotas, période de 30 jours, expiration sans prélèvement, paiement admin seul, idempotence et restitution après échec.
- Tests de sécurité avec deux clients : conversations, projets, tâches, quotas, fichiers et URL d’un autre client inaccessibles ; webhooks falsifiés/rejoués refusés.
- Tests mobiles et desktop du parcours complet, y compris imports limites, streaming, tâche longue, erreur 402/403/429, reprise, aperçu et téléchargement.
- Mesure de plusieurs vidéos par durée/résolution, avec retouche, puis calcul `prix – IA – montage – Cloud – licence musique – coût du contrôle manuel`.
- Vérification PWA sans mettre en cache les médias privés, nettoyage à 90 jours et mise à jour RGPD/CGV pour les nouveaux sous-traitants et contenus IA.

### Conditions avant publication
1. Validation des règles de période et de retouche.
2. Plan de crédits suffisant et plafonds configurés ; compte Shotstack et clé enregistrée ; licence musique validée.
3. Rapport de coûts réels accepté et tests de sécurité/parcours réussis.
4. Présentation du résultat en aperçu, puis décision explicite du propriétaire de publier. Aucun déploiement public ne fait partie de l’exécution automatique du plan.
