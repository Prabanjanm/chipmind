from app.parsers.power_parser import compute_power


class PowerTool:
    """
    Liberty-based static + dynamic power estimate.

    Like timing, there is no bundled power-analysis engine (e.g.
    PrimeTime PX / OpenSTA power) in the current OSS CAD Suite build, so
    power is estimated from the same Nangate45 Liberty data already used
    for area and timing:

      - leakage (static) power = sum(cell_count * cell_leakage_power)
      - dynamic (switching) power = sum(cell_count * avg switching energy)
        scaled by an assumed switching activity factor and clock
        frequency, since no real testbench/VCD activity data exists yet.
    """

    def __init__(
        self,
        liberty_file: str,
        switching_activity: float,
        clock_frequency_mhz: float,
    ):
        self.liberty_file = liberty_file
        self.switching_activity = switching_activity
        self.clock_frequency_mhz = clock_frequency_mhz

    def analyze(self, cell_types: dict[str, int]) -> dict:

        if not cell_types:
            return {
                "status": "failed",
                "error": "No mapped cell types available for power estimation",
            }

        try:
            result = compute_power(
                cell_types=cell_types,
                liberty_file=self.liberty_file,
                switching_activity=self.switching_activity,
                clock_frequency_mhz=self.clock_frequency_mhz,
            )

        except Exception as exc:
            return {
                "status": "failed",
                "error": str(exc),
            }

        return {
            "status": "passed",
            **result,
        }
