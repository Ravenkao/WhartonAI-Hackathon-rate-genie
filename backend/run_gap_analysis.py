import json
import sys
from datetime import date

from backend.data_loader import get_property_context
from backend.gap_analysis import score_topics


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python -m backend.run_gap_analysis <property_id> [renovation_date YYYY-MM-DD]")
        return 1

    property_id = sys.argv[1]
    renovation_date = date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else None
    property_row, reviews = get_property_context(property_id)
    scores = score_topics(property_row=property_row, reviews=reviews, renovation_date=renovation_date)
    result = [
        {
            "topic": score.topic,
            "final_score": score.final_score,
            "reason": score.reason,
            "layer_1_recency": score.layer_1_recency,
            "layer_2_decay_multiplier": score.layer_2_decay_multiplier,
            "layer_3_renovation_multiplier": score.layer_3_renovation_multiplier,
            "missingness": score.missingness,
            "conflict": score.conflict,
            "answerability": score.answerability,
            "review_relevance": score.review_relevance,
            "evidence": score.evidence,
        }
        for score in scores
    ]
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
