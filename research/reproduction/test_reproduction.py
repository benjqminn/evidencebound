import unittest
from research.reproduction.reproduce import (
    RESEARCH, canonical_figures, descriptive_results, logical_bounds,
    read_aggregates, studio_summary,
)


class ReleasedMeasurements(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.aggregate = read_aggregates()
        cls.results = descriptive_results(cls.aggregate)

    def test_historical_occurrences(self):
        self.assertEqual(self.results["historical_nonexistent"], {"n": 46, "denominator": 225, "percent": 20.4})

    def test_namespace_composite_is_distinct_from_acceptance(self):
        original, namespaced = (self.results["namespace"][k] for k in ("original", "namespaced"))
        self.assertEqual([x["strict"]["n"] for x in (original,namespaced)], [6,3])
        self.assertEqual([x["post_hoc_composite"]["n"] for x in (original,namespaced)], [3,3])

    def test_citation_and_admission_denominators(self):
        self.assertEqual(self.results["strict_generation"]["n"], 36)
        present, absent = (self.results["citation_instruction"][k] for k in ("present", "absent"))
        self.assertEqual([(p["strict"]["n"],p["strict"]["denominator"]) for p in (present,absent)], [(17,24),(19,24)])
        self.assertEqual([(p["visible_occurrences"]["n"],p["visible_occurrences"]["denominator"]) for p in (present,absent)], [(256,256),(225,243)])

    def test_recovery_keeps_contract_and_endpoint_yields_distinct(self):
        self.assertEqual([self.results["target_coverage"][k]["n"] for k in "ABC"], [242,370,380])
        self.assertEqual([self.results["fully_contract_valid"][k]["n"] for k in "ABC"], [242,370,370])
        self.assertEqual(self.results["recoveries"], {"B":128,"C":10,"unrecovered":100})

    def test_fixed_classes_bound_all_scheduled_assignments(self):
        observed = studio_summary(self.aggregate)
        for layer, expected in zip("ABC", [(43,145,4,68),(52,69,5,26),(57,69,5,21)],strict=True):
            states = observed["layers"][layer]["bounds"]
            self.assertEqual(tuple(states[s][k] for s in ("incomplete","complete") for k in ("lower","upper")),expected)
            self.assertEqual([states[s]["scheduled"] for s in ("incomplete","complete")],[180,180])
        self.assertEqual(self.results["minimum_layer_c_difference_percentage_points"],20.0)
        with self.assertRaises(ValueError):
            logical_bounds(scheduled=180,available=78,observed=79)

    def test_visible_id_grounding_outcome(self):
        self.assertEqual(self.results["visible_citation_factual_ratings"]["C"],{"n":366,"denominator":1228,"percent":29.8})

    def test_all_nine_figures_match_the_preserved_bytes(self):
        figures=canonical_figures(self.aggregate)
        self.assertEqual(len(figures),9)
        for name,rendered in figures.items():
            with self.subTest(filename=name):
                self.assertEqual((RESEARCH/"figures"/name).read_bytes(),rendered)
