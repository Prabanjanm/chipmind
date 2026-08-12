class PPAService:
    """
    Unifies the already-computed area (synthesis), timing, and power
    results into a single PPA summary, and ranks which of the three
    objectives is closest to (or over) its reference budget.

    Bottleneck identification here is intra-design (this run only), not
    a comparison against a prior/optimized run - that's Phase 8. It
    works by expressing each objective as a fraction of a configurable
    target budget (utilization ratio); whichever ratio is largest is
    reported as the current bottleneck. Ties fall back to declaration
    order (area, timing, power).
    """

    def __init__(
        self,
        target_area_um2: float,
        target_delay_ns: float,
        target_power_mw: float,
    ):
        self.target_area_um2 = target_area_um2
        self.target_delay_ns = target_delay_ns
        self.target_power_mw = target_power_mw

    def summarize(
        self,
        synthesis: dict,
        timing: dict,
        power: dict,
    ) -> dict:

        if synthesis.get("status") != "passed":
            return {
                "status": "failed",
                "error": "PPA summary requires synthesis to have passed",
            }

        if timing.get("status") != "passed":
            return {
                "status": "failed",
                "error": "PPA summary requires timing analysis to have passed",
            }

        if power.get("status") != "passed":
            return {
                "status": "failed",
                "error": "PPA summary requires power analysis to have passed",
            }

        area_um2 = synthesis["area"]["total_cell_area"]
        delay_ns = timing["worst_delay"]
        logic_depth = timing["logic_depth"]

        leakage_power_mw = power["leakage_power_mw"]
        dynamic_power_mw = power["dynamic_power_mw"]
        total_power_mw = power["total_power_mw"]

        utilization = {
            "area": self._ratio(area_um2, self.target_area_um2),
            "timing": self._ratio(delay_ns, self.target_delay_ns),
            "power": self._ratio(total_power_mw, self.target_power_mw),
        }

        ranking = sorted(
            utilization,
            key=lambda objective: utilization[objective],
            reverse=True,
        )

        bottleneck = ranking[0]

        return {
            "status": "passed",
            "summary": {
                "area_um2": area_um2,
                "delay_ns": delay_ns,
                "logic_depth": logic_depth,
                "leakage_power_mw": leakage_power_mw,
                "dynamic_power_mw": dynamic_power_mw,
                "total_power_mw": total_power_mw,
            },
            "targets": {
                "area_um2": self.target_area_um2,
                "delay_ns": self.target_delay_ns,
                "power_mw": self.target_power_mw,
            },
            "utilization": {
                key: round(value, 6)
                for key, value in utilization.items()
            },
            "bottleneck": bottleneck,
            "ranking": ranking,
        }

    @staticmethod
    def _ratio(value: float, target: float) -> float:

        if not target:
            return 0.0

        return value / target
