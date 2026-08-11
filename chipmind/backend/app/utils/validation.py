from pathlib import Path


ALLOWED_RTL_EXTENSIONS = {
    ".v",
    ".sv",
    ".vh",
    ".svh",
}


def validate_rtl_filename(
    filename: str,
) -> str:

    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_RTL_EXTENSIONS:
        raise ValueError(
            "Unsupported RTL file. "
            "Allowed extensions: .v, .sv, .vh, .svh"
        )

    return extension


def detect_rtl_language(
    filename: str,
) -> str:

    extension = Path(filename).suffix.lower()

    if extension in {".sv", ".svh"}:
        return "systemverilog"

    return "verilog"