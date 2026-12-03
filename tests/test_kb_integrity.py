"""Integrity and provenance assertions for the Sanqixian LLM Architecture Knowledge Base."""

import unittest

from sqx_atlas.validator import validate_all


class TestKnowledgeBaseIntegrity(unittest.TestCase):
    def test_full_dataset_validation_passes(self) -> None:
        errors, summary = validate_all()
        self.assertEqual(errors, [], f"Validation errors found:\n" + "\n".join(errors))
        self.assertGreaterEqual(summary["total_models"], 150)
        self.assertGreaterEqual(summary["models_with_params"], 135)
        self.assertGreaterEqual(summary["papers"], 24)
        self.assertGreaterEqual(summary["formulas"], 10)
        self.assertGreaterEqual(summary["glossary_terms"], 32)


if __name__ == "__main__":
    unittest.main()
