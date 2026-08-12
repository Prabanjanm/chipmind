from app.parsers.liberty_parser import (
    parse_liberty_cell_leakage,
    parse_liberty_cell_switching_energy,
)


def compute_power(
    cell_types: dict[str, int],
    liberty_file: str,
    switching_activity: float,
    clock_frequency_mhz: float,
) -> dict:
    """
    Estimate static (leakage) and dynamic (switching) power for a
    mapped netlist from Liberty data.

    Units:
      - leakage:  cell_leakage_power is in nW (Nangate45 leakage_power_unit)
                  -> leakage_power_mw = sum(count * leakage_nW) / 1e6
      - dynamic:  switching energy per toggle is in pJ (nW * ns)
                  -> dynamic_power_mw = total_energy_pJ * activity * freq_MHz / 1000
                     (pJ * MHz = 1e-12 J * 1e6 /s = 1e-6 W = uW, so this
                     already includes the pJ->mW conversion: uW / 1000 = mW)

    `switching_activity` is the assumed probability that a cell's output
    toggles per clock cycle (there is no real testbench/VCD activity
    data yet), and `clock_frequency_mhz` is an assumed operating
    frequency - both are estimates, not measured values.
    """

    cell_leakage = parse_liberty_cell_leakage(liberty_file)
    cell_energy = parse_liberty_cell_switching_energy(liberty_file)

    total_leakage_nw = 0.0
    total_energy_pj = 0.0
    unmatched_cells = []

    for cell_name, count in cell_types.items():

        leakage = cell_leakage.get(cell_name)
        energy = cell_energy.get(cell_name)

        if leakage is None and energy is None:
            unmatched_cells.append(cell_name)
            continue

        if leakage is not None:
            total_leakage_nw += count * leakage

        if energy is not None:
            total_energy_pj += count * energy

    leakage_power_mw = total_leakage_nw / 1_000_000

    dynamic_power_mw = (
        total_energy_pj
        * switching_activity
        * clock_frequency_mhz
        / 1000
    )

    total_power_mw = leakage_power_mw + dynamic_power_mw

    return {
        "leakage_power_mw": round(leakage_power_mw, 6),
        "dynamic_power_mw": round(dynamic_power_mw, 6),
        "total_power_mw": round(total_power_mw, 6),
        "assumptions": {
            "switching_activity": switching_activity,
            "clock_frequency_mhz": clock_frequency_mhz,
        },
        "unmatched_cells": unmatched_cells,
    }
