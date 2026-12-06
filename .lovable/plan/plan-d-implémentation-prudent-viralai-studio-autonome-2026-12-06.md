# Plan d’implémentation prudent — ViralAI Studio autonome

## Décision de périmètre

Construire une première phase privée et testable sans publier, sans modifier les tarifs/quotas affichés publiquement et sans appel IA payant. Les conversations multiples et leur historique seront persistés dans la base privée, avec une URL par conversation.

Le texte, la voix et la vidéo du catalogue IA consomment des crédits : leur intégration active et tout test d’inférence attendent une validation explicite séparée. L’interface indiquera « génération non activée » au lieu de simuler une réponse ou une vidéo.

## Audit de l’existant

### Déjà opérationnel

- TanStack Start, PWA, identité visuelle et navigation mobile.
- Authentification réelle, espace client et administration protégée par rôle serveur.
- Commandes persistées, virement manuel, validation admin et livraison.
- Tables `orders`, `order_files`, `payment_settings`, `user_roles` avec RLS.
- Buckets privés `order-uploads` et `order-deliveries`, 50 Mo/fichier, images/vidéos pour les imports.
- Le compte admin autorisé et les paramètres de virement sont configurés.

### Absent ou à renforcer

- Aucun assistant, historique de conversations, projet autonome, moteur de tâches, quota transactionnel ou journal de coûts.
- Aucun montage MP4, voix off, sous-titres, musique, filigrane ou téléchargement de rendu autonome.
- Seuls les secrets gérés `LOVABLE_API_KEY` et `LOVABLE_CRON_SECRET` existent ; aucun service de montage externe n’est configuré.
- Les uploads actuels sont protégés par dossier utilisateur, mais les nouvelles données doivent aussi vérifier le projet propriétaire et borner taille, type, nombre et chemins.
- Le linter signale deux fonctions privilégiées appelables par les comptes connectés (`has_role`, `declare_transfer_sent`). Leur accès est intentionnel et leurs conditions seront revérifiées ; les nouvelles fonctions sensibles seront limitées au rôle minimal.

## Modèles et coûts constatés, sans inférence

Catalogue du workspace vérifié : `workspace_models: included`, 69 modèles. Disponibilité au catalogue ≠ test de génération réussi.

- Assistant/script : `openai/gpt-6-astra`, surfaces Responses et Chat Completions ; 0,00004 crédit/token texte entrant et 0,0002 sortant au premier palier. Exemple indicatif : 2 000 entrées + 1 000 sorties = 0,28 crédit.
- Vidéo par tokens : `google/gemini-omni-1.2-flash`, sortie 0,000048 crédit/token. À 5 792 tokens/seconde en 720p : environ 4,17024 crédits pour 15 s, 5,56032 pour 20 s et 8,34048 pour 30 s, hors entrées et autres étapes.
- Vidéo facturée à la seconde en 720p : `google/veo-3.1-lite` 0,2 crédit/s ; `google/veo-3.1-fast` 0,4 crédit/s ; `google/veo-3.1` 1,6 crédit/s. Une vidéo de 15/20/30 s coûte donc respectivement 3/4/6, 6/8/12 ou 24/32/48 crédits, hors autres étapes.
- Voix : `google/gemini-3.1-flash-tts-preview`, 0,000004 crédit/token texte entrant et 0,00008/token audio sortant.
- Transcription : `openai/gpt-transcribe`, 0,0003 crédit/seconde audio.
- Musique : `google/lyria-3-clip-preview`, 0,16 crédit/requête ; licence et conditions d’usage commercial à valider avant promesse client.

Ces montants ne démontrent ni marge ni coût final : entrées, retouches, stockage, trafic, montage et échecs facturés restent à mesurer. Omni conserve des données côté fournisseur sur la surface vidéo ; les modalités de consentement et d’information devront être validées avant activation.

## Phase A — implémentable maintenant, sans appel payant

1. **Données privées et routes**
   - Ajouter `assistant_conversations`, `assistant_messages`, `video_projects`, `project_media`, `generation_jobs`, `usage_ledger`, `autonomous_plan_limits` et `ai_controls`.
   - Grants minimaux, RLS propriétaire/admin, index et lectures propriétaire pour tous les états, y compris brouillons et erreurs.
   - Routes privées `/assistant` et `/assistant/$conversationId` : liste de conversations, nouvelle conversation, historique restauré après rechargement, prompt enregistré et focus du champ.
   - Nouveau projet lié à une conversation : texte ou médias importés, plateforme, durée et état. Prévisualisation/téléchargement visibles uniquement lorsqu’un vrai fichier existe.

2. **Imports et rendus privés**
   - Nouveaux buckets privés `project-media` et `video-renders`, chemins `{user_id}/{project_id}/...`.
   - Validation MIME, taille, quantité et propriété du projet ; liens signés courts après vérification serveur de la ligne média/rendu.
   - Aucun montage ou MP4 fictif ; les boutons restent indisponibles avec leur raison.

3. **Quotas et coûts, verrouillés par défaut**
   - Valeurs internes initiales : Free 2 vidéos/15 s/filigrane ; Creator 4/20 s/sans filigrane ; Pro 10/30 s/sans filigrane. Elles ne remplacent pas le catalogue public actuel.
   - Paramètres admin modifiables, plafonds de coût et interrupteur global `generation_enabled = false`.
   - Fonction transactionnelle avec verrouillage, clé d’idempotence et réservation avant toute tâche ; aucun dépassement de quota ni double débit concurrent.
   - Journal `reserved / consumed / released` ; restitution sur échec confirmé, aucun renvoi automatique après résultat inconnu.
   - Compteur privé dans l’espace client et vue admin des limites, usages et tâches.

4. **Tests et vérification**
   - Tests des valeurs Free/Creator/Pro, durée, filigrane, quota, réservation/idempotence/restitution et refus tant que la génération est désactivée.
   - Deux comptes de test : aucune lecture/écriture croisée des conversations, projets, tâches ou fichiers ; admin seul pour limites et tâches globales.
   - Créer deux conversations, naviguer entre leurs URL, recharger et vérifier leur historique ; uploads et états vérifiés sur mobile et desktop.
   - Tests, lint et contrôle du build ; commit local uniquement. Aucune publication.

## Phase B — après validation explicite des appels payants

- Installer/configurer le SDK Gateway, générer les contrats du modèle choisi, puis activer d’abord le streaming texte avec coût journalisé, limites et arrêt utilisateur.
- Script/storyboard structuré, modifications en langage naturel et versions sans écrasement.
- Pilote vidéo borné : un appel explicite à la fois, estimation et plafond avant appel, sauvegarde du résultat et coût réel.
- Montage MP4/filigrane/mixage : service externe compatible avec l’exécution serverless. Shotstack reste la piste proposée ; compte et `SHOTSTACK_API_KEY` seraient nécessaires dans **Project Settings → Secrets**, sans souscription ni appel avant autorisation.
- Webhooks signés, revérification fournisseur, tâches asynchrones bornées et réconciliation ; musique uniquement avec licence client/commerciale documentée.

## Critères avant toute publication

- Validation écrite de l’activation texte puis vidéo et du budget maximal.
- Mesures réelles de coûts et rentabilité, limites anti-abus testées, consentement/mentions de confidentialité validés pour les fournisseurs retenus.
- Parcours complet d’un prompt ou de médias jusqu’à un vrai MP4, échec sans débit et isolation multi-comptes démontrés.
- Décision séparée sur le remplacement de la grille publique et sur la publication ; les pages publiques actuelles restent intactes dans la phase A.
