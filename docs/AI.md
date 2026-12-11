# Couche IA (assistant de quiz, tuteur, quiz à la volée)

Code : `src/lib/ai/` (fournisseurs, quotas, génération), `src/app/api/ai/tutor` (streaming), `src/components/ai/ai-tutor.tsx`.

## Fournisseurs (variables d'environnement, serveur uniquement)

| Variables | Effet |
|---|---|
| `ANTHROPIC_API_KEY` (+ `AI_MODEL` facultatif, défaut `claude-opus-5-5`) | Fournisseur Anthropic (SDK officiel) |
| `AI_BASE_URL` + `AI_MODEL` (+ `AI_API_KEY`) | API compatible OpenAI (`/chat/completions`) : Mistral, Groq, Gemini compatible, Ollama… |
| aucune | Mode démonstration : générateur hors-ligne déterministe, tuteur masqué |
| `AI_PROVIDER=offline\|anthropic\|openai` | Force le choix |

## Quotas et réglages

Appels à un vrai modèle par utilisateur et par jour (UTC) : étudiant 30, enseignant 120, admin 300. Le mode démonstration ne consomme rien.
Surcharge : ligne `site_settings` de clé `ai` : `{ "dailyLimits": { "student": 50 }, "tutorEnabled": false }`.
Chaque appel est journalisé dans `ai_generations` (`kind` : `quiz`, `practice`, `tutor`, `faq`) avec jetons et historique.

## Données de confidentialité

Le contenu des leçons (jamais les solutions d'exercices ni les corrigés de quiz), les consignes de l'enseignant et, pour « Suggérer une réponse », le texte de la question de l'étudiant sont envoyés au fournisseur choisi.
Les quiz à la volée des étudiants sont des lignes `quizzes` dont la clé commence par `practice:` (à exclure des listes de quiz d'un cours).
