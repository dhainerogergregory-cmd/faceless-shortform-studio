# Plan technique — ViralAI Studio autonome

## 1. Existant vérifié

**Déjà en place** : TanStack Start, identité visuelle, manifeste/icônes PWA et aide à l’installation ; authentification réelle ; compte admin confirmé ; espaces client et admin ; virement manuel avec référence et validation admin ; statuts et livraison privée.

La base contient `orders`, `order_files`, `payment_settings`, `user_roles`, toutes avec RLS. Les deux buckets sont privés, limités à 50 Mo/fichier, avec accès propriétaire/admin et liens signés de cinq minutes. Aucune commande n’est enregistrée : la grille peut être remplacée sans migrer de commandes historiques.

**Absent actuellement** : appels IA, assistant, scripts/storyboards, génération, montage, voix, sous-titres, abonnements, quotas, coûts, file de tâches et webhooks. Aucun connecteur externe n’est configuré ; seuls `LOVABLE_API_KEY` et `LOVABLE_CRON_SECRET` sont présents.

Le workspace est sur le plan **Free** : 4 crédits IA et 20 crédits Cloud inclus mensuellement. Cela ne suffit pas à ouvrir les quotas proposés commercialement.

## 2. Hypothèses à valider

- Un « mois » est une **période glissante de 30 jours**. Free se renouvelle sans paiement ; Creator/Pro expirent sans prélèvement puis repassent en Free.
- Une vidéo décomptée est une vidéo finale livrée. Les modifications du script avant génération sont limitées anti-abus ; une retouche de montage est incluse, mais toute régénération IA consomme un quota selon un barème fixé après le pilote.
- Brouillons 360p, finaux 720p au lancement ; 1080p après validation de la marge.
- Les prix/quotas restent provisoires. Aucun changement ne sera publié sans validation explicite ; le site public reste inchangé pendant les travaux.

## 3. Services indispensables et clés

| Besoin | Solution | Configuration requise |
|---|---|---|
| Assistant, script, storyboard | `openai/gpt-6-astra`, streaming et JSON structuré via Lovable AI Gateway | Aucune clé OpenAI séparée |
| Clips IA | `google/gemini-omni-1.2-flash` via Gateway | Modèle disponible au catalogue, mais aucun appel testé |
| Voix off | `google/gemini-3.1-flash-tts-preview` | Aucune clé séparée ; coût audio à mesurer |
| Sous-titres | Timing du script ; `openai/gpt-transcribe` pour les rushes parlés | Aucune clé séparée |
| Montage, filigrane, mixage, MP4 | **Shotstack**, paiement à l’usage pour le pilote | Compte et `SHOTSTACK_API_KEY` dans **Project Settings → Secrets** |
| Musique | Catalogue dont la licence couvre clients et automatisation ; Lyria seulement après validation juridique | Licence à choisir ; clé seulement si une API est retenue |
| Tâches | Routes TanStack, webhook Shotstack, planificateur Cloud géré | Aucun service supplémentaire pour les notifications internes |

Omni produit des clips de **3 à 15 secondes** : les vidéos de 20/30 s seront assemblées à partir de plusieurs clips ; l’extension native jusqu’à 30 s sera testée avant d’être promise. Le backend serverless ne pouvant exécuter FFmpeg comme un serveur classique, un service de rendu externe est nécessaire pour un montage fiable. Shotstack est privilégié au départ ; un serveur FFmpeg dédié sera réévalué à volume suffisant.

Aucune musique ne sera annoncée « libre de droits » sans preuve. Source, licence et conditions seront enregistrées ; la licence devra couvrir la production pour des clients, pas uniquement les chaînes du propriétaire.

## 4. Données, stockage et sécurité

Nouvelles tables avec RLS, grants minimaux et index :

- `subscription_periods` : formule, début/fin, statut, référence et vérification admin ; une seule période active par utilisateur.
- `conversations`, `conversation_messages` : historique privé de l’assistant.
- `video_projects` : brief, plateforme, durée, formule/filigrane figés, script/storyboard JSON, version courante.
- `media_assets` : imports et médias générés, chemin, taille, durée, provenance et licence.
- `video_versions` : aperçu, MP4, miniature, sous-titres, numéro et filigrane.
- `generation_jobs` : état, fournisseur, identifiant distant, idempotence, bail, tentatives, coûts estimés/réels et erreur sûre.
- `usage_ledger` : réservation, consommation, restitution et coût par opération/période.
- `ai_controls` : pause et plafonds ; `admin_audit_log` : activations, ajustements et relances.

Buckets privés `project-media` et `video-renders`, chemins `{user_id}/{project_id}/...`, politiques propriétaire ou `has_role(admin)`, aucun accès anonyme. URL signées courtes, pas de cache partagé. Les webhooks valideront le corps et un jeton secret, puis **revérifieront le rendu auprès de Shotstack** avant écriture.

Starter et les anciens prix seront supprimés du catalogue, des formulaires, pages publiques, tests, CGV et métadonnées PWA. Si des commandes apparaissaient avant l’implémentation, elles seraient archivées sans réafficher Starter commercialement.

## 5. Parcours client et moteur de tâches

1. Tableau de bord mobile : formule, vidéos restantes, expiration, projets et tâches.
2. Assistant façon ChatGPT : conversation persistée, import de photos/clips, clarification, script et storyboard modifiables.
3. Bouton explicite **Générer**, avec durée, résolution, filigrane et quota affichés ; jamais de génération au chargement d’une page.
4. Transaction atomique : vérifier période, quota, budget et limites, puis réserver avant tout appel payant.
5. Pipeline asynchrone : médias → clips IA/rushes → voix → sous-titres → musique autorisée → montage Shotstack → contrôle → stockage privé.
6. États `en file / génération / montage / prêt / échec / suspendu`, historique, prévisualisation et téléchargement signé.
7. Modifications par conversation, nouvelles versions sans écrasement. Restitution du quota après échec technique confirmé non facturé ; aucun renvoi automatique après un résultat inconnu.

La file aura clé d’idempotence unique, bail expirant, lot borné et verrou anti-parallélisme. Webhooks d’abord ; réconciliation horaire bornée en secours (24 exécutions/jour maximum). Les erreurs 402/403 suspendront les appels et alerteront l’admin ; les 429 seront différés ; un refus de contenu terminera la tâche sans contournement.

## 6. Offres et activation manuelle

| Offre | Prix | Quota provisoire | Durée | Filigrane |
|---|---:|---:|---:|---|
| Free | 0 € | 2 vidéos / 30 jours | 15 s | ViralAI |
| Creator | 9,99 € | 4 vidéos / 30 jours | 20 s | Non |
| Pro | 19,99 € | 10 vidéos / 30 jours | 30 s | Non |

Free s’active après confirmation du compte, sans coordonnées bancaires, avec quotas serveur. Pour Creator/Pro : demande de période, virement avec référence, déclaration client, contrôle bancaire puis activation de 30 jours par l’admin. Aucun statut payé sans cette action. Renouvellement manuel, rappel interne avant expiration, historique et retour en Free. Aucun Stripe, PayPal, prélèvement ou recharge automatique.

Limites initiales : une vidéo active par utilisateur, concurrence globale bornée, quotas de messages/fichiers, taille et durée validées côté serveur. Les seuils définitifs seront réglables après le pilote.

## 7. Coûts et prévention des dépassements

Catalogue Gateway vérifié le 6 décembre 2026. Omni coûte `0,000048` crédit/token vidéo ; Google indique 5 792 tokens/s en 720p [1](https://ai.google.dev/gemini-api/docs/models/gemini-omni-flash). Le tableau couvre **uniquement la vidéo**, hors assistant, entrées, voix, musique, montage, Cloud et retouches.

| Offre | 720p / vidéo | Quota complet / client |
|---|---:|---:|
| Free | 4,17024 crédits | 8,34048 crédits |
| Creator | 5,56032 crédits | 22,24128 crédits |
| Pro | 8,34048 crédits | 83,40480 crédits |

En 360p, les quotas complets sont respectivement 2,78064, 7,41504 et 27,80640 crédits. Lyria Clip ajoute 0,16 crédit/musique ; un échange assistant de 2 000 tokens entrants + 1 000 sortants coûte 0,28 crédit ; la transcription coûte 0,0003 crédit/seconde. La voix sera mesurée sur des exemples réels.

Shotstack annonce 10 $ pour 50 minutes à l’usage ou 39 $/mois pour 250 minutes [1](https://shotstack.io/pricing/). Le pilote utilisera le paiement à l’usage. Cloud facture base, stockage, réseau et calcul à l’usage ; aucun prix fixe par vidéo ne sera inventé. La suppression 90 jours après livraison limitera le stockage. Ordre de grandeur à mesurer : 100 projets × 100 Mo × 3 mois ≈ 30 Go, hors multiples versions importantes.

Avant chaque appel : estimation/réservation du coût, plafonds journalier et mensuel global/utilisateur, blocage si le budget projeté est dépassé. L’admin distinguera estimations et coûts réels, avec tokens, durée, modèle, rendu, stockage et échecs. La marge en euros ne sera calculée qu’après réconciliation avec **More → Usage** : `prix – IA – montage – Cloud – licence musique – contrôle manuel`.

## 8. Réalisation, tests et publication

### Étapes
1. **Prototype privé mesuré** : SDK Gateway, clips 15 s 360p/720p, voix, transcription, musique test et rendu Shotstack sandbox ; aucune réussite affichée publiquement avant ces essais.
2. Schéma, RLS, buckets, quotas transactionnels et nouvelle grille partout, textes légaux compris.
3. Assistant, projets, imports, scripts/storyboards et historique.
4. File de génération/montage, webhooks, versions, aperçu et téléchargement.
5. Activation manuelle, admin des utilisateurs/quotas/tâches/coûts/stockage et anti-abus.
6. Pilote fermé, rapport de coûts et validation du propriétaire.

### Tests obligatoires
- Prix, durées, filigrane Free, quotas, 30 jours, expiration sans prélèvement, paiement admin seul, idempotence et restitution après échec.
- Deux clients : conversations, projets, tâches, quotas, fichiers et URL d’autrui inaccessibles ; webhooks falsifiés/rejoués refusés.
- Parcours mobile/desktop complet : imports limites, streaming, tâche longue, 402/403/429, reprise, aperçu et téléchargement.
- Plusieurs mesures par durée/résolution avec retouche ; coûts réels et marge documentés.
- PWA sans cache des médias privés, nettoyage à 90 jours, RGPD/CGV adaptés aux nouveaux sous-traitants et contenus IA.

### Conditions de publication
1. Valider période et règles de retouche.
2. Disposer de crédits suffisants, plafonds configurés, clé Shotstack et licence musicale validée.
3. Accepter le rapport de coûts et réussir les tests de sécurité/parcours.
4. Examiner l’aperçu puis décider explicitement de publier. Aucune publication automatique n’est incluse.
