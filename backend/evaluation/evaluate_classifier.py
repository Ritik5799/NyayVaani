"""Evaluate the rule-based classifier against a small curated reference set.

The bundled examples are a development benchmark, not an independently reviewed
or representative validation dataset.
"""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Sequence

from app.config import CATEGORY_DEFINITIONS, SUPPORTED_LANGUAGES
from app.services.nlp_classifier import classify_grievance

DEFAULT_CASES_PATH = Path(__file__).with_name("classifier_cases.json")
CATEGORY_LABELS = list(CATEGORY_DEFINITIONS)


def load_cases(path: Path = DEFAULT_CASES_PATH) -> List[Dict[str, str]]:
    """Load and validate benchmark examples from JSON."""
    with path.open(encoding="utf-8") as cases_file:
        cases = json.load(cases_file)
    if not isinstance(cases, list) or not cases:
        raise ValueError("Evaluation cases must be a non-empty JSON list.")

    required_fields = {"id", "language", "text", "expected_category"}
    seen_ids = set()
    for index, case in enumerate(cases):
        if not isinstance(case, dict) or not required_fields.issubset(case):
            raise ValueError(f"Case {index + 1} is missing required fields: {sorted(required_fields)}")
        if any(not isinstance(case[field], str) or not case[field].strip() for field in required_fields):
            raise ValueError(f"Case {case.get('id', index + 1)} contains an empty or invalid field.")
        if case["id"] in seen_ids:
            raise ValueError(f"Duplicate evaluation case id: {case['id']}")
        if case["language"] not in SUPPORTED_LANGUAGES:
            raise ValueError(f"Unsupported language in case {case['id']}: {case['language']}")
        if case["expected_category"] not in CATEGORY_DEFINITIONS:
            raise ValueError(
                f"Unknown expected category in case {case['id']}: {case['expected_category']}"
            )
        seen_ids.add(case["id"])
    return cases


def _divide(numerator: float, denominator: float) -> float:
    return numerator / denominator if denominator else 0.0


def evaluate_cases(cases: Sequence[Dict[str, str]], confidence_bins: int = 10) -> Dict[str, Any]:
    """Return classification, per-language, per-category, and calibration metrics."""
    if not cases:
        raise ValueError("At least one evaluation case is required.")
    if confidence_bins < 1:
        raise ValueError("confidence_bins must be at least 1.")

    labels = CATEGORY_LABELS
    confusion = {actual: {predicted: 0 for predicted in labels} for actual in labels}
    language_counts: Dict[str, Counter] = {}
    bin_counts = [0] * confidence_bins
    bin_confidence_sums = [0.0] * confidence_bins
    bin_correct_counts = [0] * confidence_bins
    correct_count = 0
    confidence_sum = 0.0

    for case in cases:
        expected = case["expected_category"]
        if expected not in confusion:
            raise ValueError(f"Unknown expected category: {expected}")

        result = classify_grievance(case["text"])
        predicted = result.category
        if predicted not in confusion:
            raise ValueError(f"Classifier returned an unknown category: {predicted}")

        is_correct = predicted == expected
        correct_count += int(is_correct)
        confusion[expected][predicted] += 1
        confidence_sum += result.confidence

        language_result = language_counts.setdefault(case["language"], Counter())
        language_result["total"] += 1
        language_result["correct"] += int(is_correct)

        bin_index = min(int(result.confidence * confidence_bins), confidence_bins - 1)
        bin_counts[bin_index] += 1
        bin_confidence_sums[bin_index] += result.confidence
        bin_correct_counts[bin_index] += int(is_correct)

    per_category = {}
    f1_scores = []
    for label in labels:
        true_positive = confusion[label][label]
        false_positive = sum(confusion[actual][label] for actual in labels if actual != label)
        false_negative = sum(confusion[label][predicted] for predicted in labels if predicted != label)
        precision = _divide(true_positive, true_positive + false_positive)
        recall = _divide(true_positive, true_positive + false_negative)
        f1 = _divide(2 * precision * recall, precision + recall)
        f1_scores.append(f1)
        per_category[label] = {
            "support": sum(confusion[label].values()),
            "precision": precision,
            "recall": recall,
            "f1": f1,
        }

    calibration_bins = []
    calibration_error = 0.0
    total = len(cases)
    for index, count in enumerate(bin_counts):
        if not count:
            continue
        mean_confidence = bin_confidence_sums[index] / count
        accuracy = bin_correct_counts[index] / count
        calibration_error += (count / total) * abs(accuracy - mean_confidence)
        calibration_bins.append({
            "lower": index / confidence_bins,
            "upper": (index + 1) / confidence_bins,
            "count": count,
            "mean_confidence": mean_confidence,
            "accuracy": accuracy,
        })

    return {
        "classifier_type": "weighted_keyword_rules",
        "dataset_scope": "curated_development_examples_not_independent_validation",
        "language_used_for_inference": False,
        "cases": total,
        "accuracy": correct_count / total,
        "macro_precision": sum(item["precision"] for item in per_category.values()) / len(labels),
        "macro_recall": sum(item["recall"] for item in per_category.values()) / len(labels),
        "macro_f1": sum(f1_scores) / len(labels),
        "per_category": per_category,
        "per_language": {
            language: {
                "support": counts["total"],
                "accuracy": _divide(counts["correct"], counts["total"]),
            }
            for language, counts in sorted(language_counts.items())
        },
        "confidence": {
            "mean": confidence_sum / total,
            "expected_calibration_error": calibration_error,
            "bins": calibration_bins,
        },
        "confusion_matrix": confusion,
    }


def format_report(metrics: Dict[str, Any]) -> str:
    """Format evaluation results for human-readable terminal output."""
    lines = [
        f"Classifier evaluation ({metrics['cases']} curated cases)",
        "Scope: hand-authored regression set; not independent real-world validation.",
        "Language labels are for reporting only; the classifier receives text only.",
        f"Accuracy: {metrics['accuracy']:.3f}",
        (
            "Macro precision / recall / F1: "
            f"{metrics['macro_precision']:.3f} / {metrics['macro_recall']:.3f} / "
            f"{metrics['macro_f1']:.3f}"
        ),
        (
            "Mean confidence / expected calibration error: "
            f"{metrics['confidence']['mean']:.3f} / "
            f"{metrics['confidence']['expected_calibration_error']:.3f}"
        ),
        "",
        "Per category:",
        "Category | n | precision | recall | F1",
    ]
    for category, values in metrics["per_category"].items():
        lines.append(
            f"{category} | {values['support']} | {values['precision']:.3f} | "
            f"{values['recall']:.3f} | {values['f1']:.3f}"
        )

    lines.extend(["", "Per language:", "Language | n | accuracy"])
    for language, values in metrics["per_language"].items():
        lines.append(f"{language} | {values['support']} | {values['accuracy']:.3f}")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cases", type=Path, default=DEFAULT_CASES_PATH, help="Path to labeled JSON cases.")
    parser.add_argument("--json", action="store_true", help="Print all metrics as JSON.")
    args = parser.parse_args()

    metrics = evaluate_cases(load_cases(args.cases))
    print(json.dumps(metrics, indent=2) if args.json else format_report(metrics))


if __name__ == "__main__":
    main()
