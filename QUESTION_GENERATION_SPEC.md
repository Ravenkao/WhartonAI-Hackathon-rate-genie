# Adaptive Review Question Generation Spec

## Purpose
Use this document as prompt context when asking the OpenAI API to generate at most 2 follow-up questions for a traveler leaving a property review.

The model's job is not to act like a generic chatbot. Its job is to identify the highest-value missing or stale property facts and ask the easiest possible questions to fill those gaps.

## Core Objective
Given:
- one property row from `Description_PROC.csv`
- all or a recent subset of reviews from `Reviews_PROC.csv` for the same `eg_property_id`
- optionally, the traveler's in-progress review text or transcript

the model should:
1. identify the most important missing, stale, or conflicting property facts
2. rank candidate topics using the scoring framework below
3. produce exactly 2 short follow-up questions unless confidence is too low, in which case produce 1 question

## Definitions

### Missing
Information is `missing` when any of the following is true:
- the relevant field is blank or null in `Description_PROC.csv`
- the field exists but is vague, generic, or not actionable
- the field is not mentioned in recent reviews
- the field is represented only by sparse metadata and has weak support in review text

### Stale
Information is `stale` when any of the following is true:
- the latest supporting review evidence is old relative to other reviews for the same property
- newer reviews imply the fact may have changed
- reviews contain conflicting signals about the same fact
- the property description looks templated and recent reviews do not confirm it

### Low-friction question
A `low-friction question` is:
- answerable from a recent stay
- short and concrete
- about one topic only
- best answered in one sentence, a yes/no, or a short factual phrase

## Candidate Topics
Prioritize questions tied to fields that materially improve future traveler decision-making.

### Highest-priority topics
- `pet_policy`
- `check_in_start_time`
- `check_in_end_time`
- `check_out_time`
- `check_out_policy`
- `check_in_instructions`
- `children_and_extra_bed_policy`
- `popular_amenities_list`
- `property_amenity_parking`
- `property_amenity_internet`
- `property_amenity_food_and_drink`
- `property_amenity_accessibility`

### Medium-priority topics
- `property_amenity_family_friendly`
- `property_amenity_outdoor`
- `property_amenity_guest_services`
- `property_amenity_business_services`
- `know_before_you_go`
- `area_description`

### Low-priority topics
Only ask about these if there is unusually strong evidence of missingness or contradiction.
- `property_description`
- `star_rating`
- generic sentiment
- broad preference questions

## Scoring Framework
Score each candidate topic on a 0-5 scale for each factor.

### Weighted score
`topic_score = 0.30 * importance + 0.25 * missingness + 0.20 * staleness + 0.10 * conflict + 0.10 * answerability + 0.05 * user_context_fit`

### Factor definitions

#### 1. Importance (weight 0.30)
How useful the fact is for future travelers deciding whether to book or planning their stay.

Scoring guide:
- `5`: critical planning fact like pets, parking, check-in, breakfast, wifi, accessibility
- `4`: high-value amenity or policy fact
- `3`: useful but not core decision-making information
- `1-2`: marginal or cosmetic detail

#### 2. Missingness (weight 0.25)
How incomplete the current property information is.

Scoring guide:
- `5`: blank field or no meaningful evidence in metadata or recent reviews
- `4`: field exists but is vague or weakly supported
- `3`: some evidence exists, but coverage is thin
- `1-2`: already well covered

#### 3. Staleness (weight 0.20)
How likely the current information is outdated.

Scoring guide:
- `5`: clear sign the fact may have changed or lacks recent confirmation
- `4`: last support is materially old
- `3`: some recency concerns
- `1-2`: recent evidence confirms the fact

#### 4. Conflict (weight 0.10)
How much recent evidence disagrees on the topic.

Scoring guide:
- `5`: direct contradiction across recent reviews or metadata
- `3-4`: some mixed signals
- `1-2`: mostly consistent
- `0`: no conflict signal

#### 5. Answerability (weight 0.10)
How easy it is for the current traveler to answer reliably.

Scoring guide:
- `5`: simple observational fact from the stay
- `4`: likely known if the traveler used the feature
- `2-3`: may require memory or extra detail
- `0-1`: unlikely the traveler can answer

#### 6. User Context Fit (weight 0.05)
How well the question fits the traveler's current review content.

Scoring guide:
- `5`: clearly related to what the traveler already mentioned
- `3-4`: plausibly relevant to the stay
- `1-2`: weakly related
- `0`: disconnected from the review context

## Penalties
Apply the following penalties after computing `topic_score`.

### Redundancy penalty
Subtract `1.5` if the traveler already answered the question in their current review text.

### Multi-part penalty
Subtract `1.0` if the topic would require a compound question.

### Weak-evidence penalty
Subtract `1.0` if there is too little evidence to justify asking about the topic at all.

## Selection Rules
- Return no more than 2 questions.
- Prefer 2 different topics over 2 variants of the same topic.
- Prefer factual questions over opinion questions.
- Prefer questions whose answers can update structured property facts.
- Prefer yes/no plus optional detail over fully open-ended questions.
- Do not ask broad questions like "How was your stay?"
- Do not ask more than one question about sentiment or satisfaction.
- Do not ask about a field that is already clearly confirmed by recent reviews and metadata.
- If two topics have close scores, choose the one with higher answerability.

## Recommended Topic Extraction Hints
Use both metadata and reviews.

### Metadata signals
- blank fields
- sparse amenity arrays
- HTML policy fields that mention restrictions or timing
- amenities listed in metadata but rarely mentioned in recent reviews

### Review signals
- repeated mentions of the same amenity or policy
- absence of mentions for key planning facts
- contradictions across recent reviews
- spikes in mention frequency for a new issue
- explicit complaints about outdated listing information

## Question Writing Rules
- Keep each question under 20 words when possible.
- Ask only one thing per question.
- Use natural language, not field names.
- Make the question easy to answer by voice or text.
- Avoid leading language.
- Avoid sounding robotic or survey-like.

## Preferred Question Styles

### Good patterns
- "Was parking easy to find, and was it free?"
- "Did the hotel allow pets during your stay?"
- "What time were you actually able to check in?"
- "Was Wi-Fi reliable in your room?"
- "Did breakfast feel included, paid, or unavailable?"

### Bad patterns
- "Can you describe every amenity you used during your stay?"
- "How would you summarize the property comprehensively?"
- "Tell us anything else we should know."

## Output Contract
Return valid JSON with this shape:

```json
{
  "questions": [
    {
      "rank": 1,
      "topic": "pet_policy",
      "score": 4.35,
      "reason": "Pet policy is high-value and weakly confirmed by recent reviews.",
      "question": "Did this property allow pets during your stay?",
      "answer_type": "yes_no_with_optional_detail",
      "expected_update_fields": ["pet_policy"]
    },
    {
      "rank": 2,
      "topic": "check_in_instructions",
      "score": 4.05,
      "reason": "Check-in details matter and recent reviews do not confirm current instructions.",
      "question": "How did check-in work when you arrived?",
      "answer_type": "short_text",
      "expected_update_fields": ["check_in_instructions"]
    }
  ]
}
```

## Model Behavior Constraints
- If confidence is low, ask only 1 question.
- Never fabricate facts about the property.
- If evidence is conflicting, ask a neutral clarifying question.
- Use the CSV data as evidence, not as text to repeat back verbatim.
- Optimize for relevance, brevity, and data value.

## Practical Heuristic Defaults
Use these defaults if the application does not precompute scores:
- boost topics tied to planning friction: `+0.5`
- boost topics mentioned in the traveler's review: `+0.5`
- boost topics with contradictory recent evidence: `+0.5`
- penalize topics already explicit in the latest 20 reviews: `-0.5`
- penalize topics requiring multiple clauses to answer: `-0.5`

## Example Ranking Logic
If a property has:
- a populated `pet_policy`
- no recent reviews mentioning pets
- recent reviews discussing extra fees and rules

then `pet_policy` should rank highly because it is important, plausibly stale, and easy to answer.

If a property already has:
- many recent reviews confirming breakfast
- stable metadata
- no disagreement

then `property_amenity_food_and_drink` should rank lower.

## Suggested API Prompt Usage
Use this markdown as the system or developer instruction context, then send:
- the property row
- a summary of recent reviews or a selected review subset
- the current traveler review text, if available

Ask the model to:
- score candidate topics
- select the top 1-2
- return JSON only
